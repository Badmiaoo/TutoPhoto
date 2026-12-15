#!/usr/bin/env python3
"""Check CHANGELOG.md.

Usage:
  python3 scripts/changelog.py check [--base REF]
      Checks the format of the changelog. With --base, also checks that the pull request
      adds a version more recent than that of REF and removes no published version; a base
      git does not find, or whose changelog it cannot read, is an error.

The tag and the release of a version are the work of .github/workflows/kit-version.yml.
"""
import argparse
import datetime
import os
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHANGELOG = "CHANGELOG.md"
VERSION_HEADING = re.compile(r"^## \[(\d+)\.(\d+)\.(\d+)\] - (\d{4}-\d{2}-\d{2})$")
LINK_REF = re.compile(r"^\[(\d+\.\d+\.\d+)\]: \S+$")
# Ligne « ## » : elle commence, après au plus trois espaces, par « ## » sans troisième « # », avec ou sans espace
# ensuite (« ##[0.3.59] » compte). En Markdown, un titre est fait de « # » suivis d'une espace, d'une tabulation ou de la
# fin de la ligne, avec au plus trois espaces de retrait (source commonmark-spec-0-31-2 de data/sources.yaml, l. 1102-1105
# de https://raw.githubusercontent.com/commonmark/commonmark-spec/9103e341a973013013bb1a80e13567007c5cef6f/spec.txt) ;
# le contrôle compte aussi une ligne sans espace après « ## », presque sûrement une faute de frappe.
LEVEL2_HEADING = re.compile(r"^ {0,3}##(?!#)")
# Ligne qui commence comme un titre de version, à n'importe quel niveau de titre : au plus trois espaces, des « # »,
# puis un numéro X.Y.Z, avec ou sans crochet ni « v » (« ## 0.3.59 - … », « ### [0.3.59] - … »). Constat LIC-04 de
# l'audit, cas 5.
VERSION_LIKE = re.compile(r"^ {0,3}#+[ \t]*\[?[ \t]*[vV]?\d+\.\d+\.\d+")
# Avant le premier titre de version, là où s'écrivent les nouvelles sections : un titre qui contient un numéro X.Y.Z
# n'importe où (« ## Version 0.3.59 », « ## (0.3.59) ») est aussi un titre de version mal formé ; l'en-tête n'en a pas
# (relecture du Sujet 25, C1).
HEADING_WITH_VERSION = re.compile(r"^ {0,3}#+.*\d+\.\d+\.\d+")


def git(*args, check=True, env=None):
    result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, env=env)
    if check and result.returncode != 0:
        # Afficher ce que git a dit : sans cela, un échec (push refusé, par exemple) reste muet.
        sys.stderr.write(f"ERREUR : git {' '.join(args)} a échoué (code {result.returncode})\n")
        sys.stderr.write(result.stdout + result.stderr)
        sys.exit(1)
    return result


def parse(text):
    """Renvoie (versions, erreurs) ; une version = dict(version, key, date, body)."""
    versions, errors, links = [], [], set()
    current = None
    seen_version = False
    first_link = None  # numéro de la ligne du premier lien « [X.Y.Z]: … »
    misplaced_link = False
    for n, line in enumerate(text.splitlines(), 1):
        if LINK_REF.match(line):
            links.add(LINK_REF.match(line).group(1))
            current = None
            first_link = first_link or n
            continue
        if first_link and line.strip() and not misplaced_link:
            # Les liens vont tous en bas du fichier. Un lien au milieu d'une section la coupait sans rien dire, comme
            # une ligne « ## », et le tag et la release de la version n'en auraient gardé que le début (relecture du
            # Sujet 25, C2). Une seule erreur, à la première ligne de texte qui suit un lien.
            misplaced_link = True
            errors.append(f"ligne {first_link} : lien « [X.Y.Z]: … » suivi de texte (ligne {n}) ; les liens vont tous "
                          f"en bas du fichier, après la dernière section, et un lien placé dans une section la couperait")
        m = VERSION_HEADING.match(line)
        if m:
            current = None
            seen_version = True
            key = tuple(int(x) for x in m.group(1, 2, 3))
            try:
                date = datetime.date.fromisoformat(m.group(4))
            except ValueError:
                errors.append(f"ligne {n} : date invalide {m.group(4)}")
                continue
            current = {"version": ".".join(map(str, key)), "key": key, "date": m.group(4),
                       "_date": date, "lines": []}
            versions.append(current)
            continue
        if VERSION_LIKE.match(line) or line.startswith("## [") or (not seen_version and HEADING_WITH_VERSION.match(line)):
            current = None
            errors.append(f"ligne {n} : titre de version mal formé, attendu « ## [X.Y.Z] - AAAA-MM-JJ » : {line}")
            continue
        if LEVEL2_HEADING.match(line):
            current = None
            if seen_version:
                # Constat LIC-04, cas 6 : une telle ligne coupait la section qui la précède, et le tag et la release
                # de la version n'en auraient gardé que le début, sans que rien ne le dise.
                errors.append(f"ligne {n} : ligne « ## » placée après le premier titre de version, qui n'est pas un "
                              f"titre de version ; elle couperait la section qui la précède : {line}")
            continue
        if current is not None:
            current["lines"].append(line)
    for v in versions:
        v["body"] = "\n".join(v.pop("lines")).strip("\n")
        if not v["body"].strip():
            errors.append(f"version {v['version']} : section vide")
        if v["version"] not in links:
            errors.append(f"version {v['version']} : lien « [{v['version']}]: … » manquant en bas du fichier")
    seen = set()
    for prev, nxt in zip(versions, versions[1:]):
        if nxt["key"] >= prev["key"]:
            errors.append(f"versions dans le désordre : {prev['version']} avant {nxt['version']}")
        if nxt["_date"] > prev["_date"]:
            errors.append(f"dates dans le désordre : {prev['version']} ({prev['date']}) avant {nxt['version']} ({nxt['date']})")
    for v in versions:
        if v["version"] in seen:
            errors.append(f"version en double : {v['version']}")
        seen.add(v["version"])
    if not versions:
        errors.append("aucune version")
    return versions, errors


def first_line(text):
    """Première ligne non vide d'un message de git, ou « (sans message) »."""
    return next((line.strip() for line in text.splitlines() if line.strip()), "(sans message)")


def base_errors(base, versions):
    """Erreurs de la comparaison avec la base. Une base introuvable ou illisible est une erreur (constat LIC-04) :
    avant la version 0.3.85, elle passait en silence, et le contrôle ne comparait rien.

    « rev-parse --verify --end-of-options <base>^{commit} » échoue si la base est vide ou ne désigne pas un commit, et
    ne prend pas un nom qui commence par « - » pour une option : forme que donne la documentation de git (source
    git-2-56-1-rev-parse-verify de data/sources.yaml, l. 108-126 et 498-505 de
    https://raw.githubusercontent.com/git/git/03b41523c576f26ad34085378717a0c1b287470f/Documentation/git-rev-parse.adoc).
    """
    # Sans --quiet, git dit pourquoi un nom n'est pas lu (« Needed a single revision », « short object ID … is
    # ambiguous »), et avertit quand deux références portent le nom (« refname … is ambiguous »), ce que --quiet tait.
    # Messages lus en anglais (LC_ALL=C), pour y trouver « ambiguous ».
    c_locale = dict(os.environ, LC_ALL="C")
    found = git("rev-parse", "--verify", "--end-of-options", f"{base}^{{commit}}", check=False, env=c_locale)
    if found.returncode != 0:
        return [f"base introuvable : « {base} » ne désigne aucun commit du dépôt local (git : {first_line(found.stderr)}) ; "
                f"nom mal écrit, ou branche à récupérer d'abord, par exemple « git fetch origin main »"]
    if "ambiguous" in found.stderr:
        # Un nom que portent deux références (une branche locale et un tag, une branche locale nommée « origin/main »…) :
        # git en prend une sans le dire ailleurs que dans cet avertissement (relecture du Sujet 25, C5).
        return [f"base ambiguë : « {base} » (git : {first_line(found.stderr)}) ; "
                f"donner le nom complet de la référence, par exemple « refs/remotes/origin/main »"]
    shown = git("show", f"{found.stdout.strip()}:{CHANGELOG}", check=False)
    if shown.returncode != 0:
        return [f"{CHANGELOG} illisible dans la base « {base} » : {first_line(shown.stderr)}"]
    base_versions, _ = parse(shown.stdout)
    if not base_versions:
        return [f"aucune version lue dans le {CHANGELOG} de la base « {base} »"]
    errors = []
    if versions[0]["key"] <= base_versions[0]["key"]:
        errors.append(f"la pull request doit ajouter une version plus récente que {base_versions[0]['version']} "
                      f"(version en tête : {versions[0]['version']})")
    mine = {v["version"] for v in versions}
    for v in base_versions:
        if v["version"] not in mine:
            errors.append(f"version publiée retirée du changelog : {v['version']}")
    return errors


def cmd_check(base):
    versions, errors = parse((ROOT / CHANGELOG).read_text(encoding="utf-8"))
    # « is not None » : une base vide (« --base "" », variable non définie dans un script) est aussi contrôlée.
    if base is not None and not errors:
        errors.extend(base_errors(base, versions))
    for e in errors:
        print(f"ERREUR : {e}")
    if not errors:
        print(f"{CHANGELOG} : {len(versions)} version(s), la plus récente {versions[0]['version']} du {versions[0]['date']}")
    return 1 if errors else 0


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_check = sub.add_parser("check")
    p_check.add_argument("--base")
    args = parser.parse_args()
    return cmd_check(args.base)


if __name__ == "__main__":
    sys.exit(main())

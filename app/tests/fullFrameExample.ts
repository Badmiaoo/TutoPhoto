// Capteur plein format des exemples de calcul : celui du Nikon Z 6, boîtier de référence du simulateur jusqu'à la
// version 1.0.124 (camera/bodies.ts n'a plus que le capteur APS-C de l'EOS R50). Les exemples chiffrés de
// docs/camera-physique.md sont écrits pour lui ; les tests qui les refont le gardent ici, avec ses valeurs d'alors :
// capteur de 35,9 × 23,9 mm et 24,5 millions de pixels effectifs [nikon-z6-specifications], capacité dérivée de
// « DxOMark Derived Sensor Characteristics » [photonstophotos-sensor-characteristics] et bruit de lecture
// [photonstophotos-read-noise] de William J. Claff.
import type { Body } from "../src/camera/bodies";

export const FULL_FRAME_EXAMPLE = {
  format: "ff",
  model: "Nikon Z 6",
  sensorWidthMm: 35.9,
  sensorHeightMm: 23.9,
  afCoverage: { horizontal: 0.9, vertical: 0.9 },
  effectivePixels: 24500000,
  fullWellElectrons: 83698,
  readNoise: [[100, 6.87], [126, 7.62], [159, 7.84], [200, 5.98], [251, 5.78], [318, 5.58], [400, 5.31], [503, 5.21], [636, 5.13], [800, 1.62], [1006, 1.49], [1273, 1.47], [1600, 1.37], [2011, 1.39], [2546, 1.37], [3200, 1.27], [4022, 1.25], [5091, 1.2], [6400, 1.21]],
} as unknown as Body;

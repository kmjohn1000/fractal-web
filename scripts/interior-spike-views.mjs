// SPIKE: the test views shared by the interior-skip bench scripts: [name, page-context setup snippet].
const place = (label) => `__vt.place(TELEPORT_DESTINATIONS.findIndex((d) => d.label === ${JSON.stringify(label)}), 0)`;
const open = (name) => `__vt.fractal(${JSON.stringify(name)}, 0)`;
export const VIEWS_LIST = [
  ["Mandelbrot whole", open("Mandelbrot")],
  ["Julia rabbit", open("Julia:Rabbit")],
  ["Burning Ship whole", open("Burn. Ship")],
  ["Tricorn whole", open("Tricorn")],
  ["Multibrot3 whole", open("Multibrot³")],
  ["Phoenix whole", open("Phoenix")],
  ["Airplane Minibrot 0.03", place("Airplane Minibrot")],
  ["Mini Mandelbrot 1.5e-12", place("Mini Mandelbrot")],
  ["Elephant Valley 1.2e-2", place("Elephant Valley")],
  ["Three-Way Branch 1e-2", place("Three-Way Branch")],
  ["Seahorse Valley 4e-10", place("Seahorse Valley")],
  ["Double Spiral 1e-8", place("Double Spiral")],
  ["Dual Mandelbrot (main pane)", `${open("Mandelbrot")}; enterDual()`],
];

// fit the phone (or, on a real phone, the 390 x 844 app) to the window
function sizeApp() {
  const phone = matchMedia('(max-width:500px),(display-mode:standalone)').matches;
  const k = phone ? Math.min(innerWidth / 390, innerHeight / 844) : Math.min(1, (innerHeight - 64) / 920, (innerWidth - 24) / 450);
  // inside the frame the app is scaled to the 402 x 874 screen
  const s = phone ? k : k * 874 / 844;
  const root = document.documentElement.style;
  root.setProperty('--k', k);
  root.setProperty('--s', s);
  root.setProperty('--x', (phone ? 0 : (402 * k - 390 * s) / 2) + 'px');
}
addEventListener("resize", sizeApp);
sizeApp();
mount();

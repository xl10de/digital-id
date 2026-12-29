// scale the 390 x 844 app to the screen
function sizeApp() {
  const phone = matchMedia('(max-width:500px),(display-mode:standalone)').matches;
  const k = phone ? Math.min(innerWidth / 390, innerHeight / 844) : Math.min(1, (innerHeight - 80) / 844, (innerWidth - 40) / 390);
  document.documentElement.style.setProperty('--k', k);
}
addEventListener("resize", sizeApp);
sizeApp();
mount();

// ========== NAVBAR: change style on scroll ==========
const navbar = document.getElementById('navbar');

function handleNavbarScroll() {
  // adds the "scrolled" class after scrolling 50px, removes it when back at the top
  navbar.classList.toggle('scrolled', window.scrollY > 50);
}

window.addEventListener('scroll', handleNavbarScroll);
handleNavbarScroll(); // run once on load, in case the page refreshes mid-scroll
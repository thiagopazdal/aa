/* Intro sequence: centered Puff House logo moves into its real header position. */
(() => {
  const loader = document.querySelector(".intro-loader");
  const headerLogo = document.querySelector(".header .logo");
  if (!loader || !headerLogo) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) { loader.remove(); return; }

  const finishIntro = () => {
    const brand = loader.querySelector(".loader-brand");
    if (!brand) { loader.remove(); return; }
    const start = brand.getBoundingClientRect();
    const end = headerLogo.getBoundingClientRect();

    headerLogo.classList.add("logo-hidden");
    const flight = document.createElement("div");
    flight.className = "logo-flight";
    flight.innerHTML = '<img src="images/logo-puff-house.jpg" alt="Puff House" style="height:100%;width:auto;display:block;">';
    document.body.appendChild(flight);

    flight.style.left = `${start.left}px`;
    flight.style.top = `${start.top}px`;
    flight.style.height = `${start.height}px`;
    flight.style.width = "auto";

    const dx = end.left - start.left;
    const dy = end.top - start.top;
    const scaleX = end.width / Math.max(start.width, 1);
    const scaleY = end.height / Math.max(start.height, 1);

    loader.classList.add("is-leaving");
    const move = flight.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) scale(${scaleX},${scaleY})`, opacity: 1 }
    ], {
      duration: 1100,
      easing: "cubic-bezier(.72,0,.2,1)",
      fill: "forwards"
    });

    loader.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 900, delay: 200, easing: "ease", fill: "forwards" }
    );

    move.onfinish = () => {
      headerLogo.classList.remove("logo-hidden");
      flight.remove();
      loader.classList.add("is-done");
      loader.remove();
    };
  };

  window.addEventListener("load", () => {
    setTimeout(finishIntro, 1800);
  }, { once: true });

  if (document.readyState === "complete") setTimeout(finishIntro, 1800);
})();

document.documentElement.classList.add("js-enabled");

/* Reveal content progressively as each section enters the viewport. */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  const selectors = [
    ".manifesto-grid > *",
    ".manifesto-photo",
    ".collection-heading > *",
    ".filters",
    ".perfume-slide",
    ".campaign-content > *",
    ".experience-intro > *",
    ".experience-item",
    ".newsletter > *"
  ];
  const targets = [...new Set(document.querySelectorAll(selectors.join(",")))];

  targets.forEach((el, index) => {
    if (el.classList.contains("reveal")) return;
    el.classList.add("scroll-reveal");
    if (el.matches(".manifesto-photo, .product-card, .campaign-content")) {
      el.classList.add("zoom-in");
    }
  });

  // Stagger sibling elements so they arrive in sequence, not all at once.
  document.querySelectorAll(
    ".manifesto-grid, .product-grid, .experience-list, .campaign-content, .newsletter"
  ).forEach(group => {
    [...group.children].forEach((child, index) => {
      if (child.classList.contains("scroll-reveal")) {
        child.style.setProperty("--reveal-delay", `${Math.min(index * 110, 440)}ms`);
      }
    });
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });

  targets.forEach(el => {
    if (!el.classList.contains("reveal")) revealObserver.observe(el);
  });
})();

const products = {
  "01": {name:"Blue Razz Ice", category:"V40 · 4000 PUFFS · ICE", filter:"v40 ice", notes:"4000 puffs · Recargable · Nicotina sintética", price:18500, image:"images/blue-razz-ice.jpg", description:"Frambuesa azul intensa con un toque fresco de hielo. Uno de los sabores más pedidos de la serie V40."},
  "02": {name:"Watermelon Ice", category:"V40 · 4000 PUFFS · ICE", filter:"v40 ice", notes:"4000 puffs · Recargable · Nicotina sintética", price:18500, image:"images/watermelon-ice.jpg", description:"Sandía jugosa con un final helado. Dulce, refrescante y muy equilibrado."},
  "03": {name:"Grape Ice", category:"V40 · 4000 PUFFS · ICE", filter:"v40 ice", notes:"4000 puffs · Recargable · Nicotina sintética", price:18500, image:"images/grape-ice.jpg", description:"Uva morada intensa con frescura de hielo. Sabor clásico y contundente."},
  "04": {name:"Peach Ice", category:"V40 · 4000 PUFFS · ICE", filter:"v40 ice", notes:"4000 puffs · Recargable · Nicotina sintética", price:18500, image:"images/peach-ice.jpg", description:"Durazno maduro con un toque helado. Suave, dulce y adictivo."},
  "05": {name:"Strawberry Apple Watermelon", category:"V35 · 3500 PUFFS", filter:"v35", notes:"3500 puffs · Disposable · Nicotina sintética", price:16500, image:"images/strawberry-apple-watermelon.jpg", description:"Mezcla frutal de frutilla, manzana y sandía. Dulce, jugoso y muy versátil."},
  "06": {name:"Blue Raspberry Ice", category:"V35 · 3500 PUFFS · ICE", filter:"v35 ice", notes:"3500 puffs · Disposable · Nicotina sintética", price:16500, image:"images/blue-raspberry-ice.jpg", description:"Frambuesa azul con hielo. Versión más compacta de la serie V35."}
};
let cart = [];
const money = n => "$ " + n.toLocaleString("es-AR");
const cartDrawer = document.querySelector(".cart-drawer");
const cartBackdrop = document.querySelector(".cart-backdrop");
const toast = document.querySelector(".toast");
let toastTimer;

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}
function openCart() {
  cartDrawer.classList.add("open"); cartBackdrop.classList.add("open");
  cartDrawer.setAttribute("aria-hidden","false"); document.body.style.overflow="hidden";
}
function closeCart() {
  cartDrawer.classList.remove("open"); cartBackdrop.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden","true"); document.body.style.overflow="";
}
document.querySelectorAll(".cart-trigger").forEach(b=>b.addEventListener("click",openCart));
document.querySelector(".close-cart").addEventListener("click",closeCart);
cartBackdrop.addEventListener("click",closeCart);

function addToCart(id) {
  const found = cart.find(item=>item.id===id);
  if(found) found.qty++; else cart.push({id,qty:1});
  renderCart(); notify(products[id].name + " agregado a tu bolsa");
}
function renderCart() {
  const count = cart.reduce((sum,item)=>sum+item.qty,0);
  document.querySelectorAll(".cart-count").forEach(el=>el.textContent=count);
  const container=document.querySelector(".cart-items");
  if(!cart.length) {container.innerHTML='<p class="empty-cart">Tu bolsa está esperando un nuevo sabor.</p>';}
  else {
    container.innerHTML=cart.map(item=>{
      const p=products[item.id];
      return `<div class="cart-row"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><p>${money(p.price)}</p><div class="quantity"><button data-qty="${item.id}" data-change="-1" aria-label="Restar">−</button><span>${item.qty}</span><button data-qty="${item.id}" data-change="1" aria-label="Sumar">+</button></div></div><button class="remove" data-remove="${item.id}">QUITAR</button></div>`;
    }).join("");
  }
  const total=cart.reduce((sum,item)=>sum+products[item.id].price*item.qty,0);
  document.querySelector(".cart-total").textContent=money(total);
}
/* 3D product carousel: click, arrows, pagination and touch swipe. */
const carousel = document.querySelector(".perfume-showcase");
const slides = [...document.querySelectorAll(".perfume-slide")];
const dots = [...document.querySelectorAll(".carousel-dot")];
let activeSlide = 0;
let touchStartX = 0;
function setActiveSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.classList.remove("is-active","is-prev","is-next","is-far");
    const diff = (i - activeSlide + slides.length) % slides.length;
    if (diff === 0) slide.classList.add("is-active");
    else if (diff === 1) slide.classList.add("is-next");
    else if (diff === slides.length - 1) slide.classList.add("is-prev");
    else slide.classList.add("is-far");
    slide.setAttribute("aria-pressed", diff === 0 ? "true" : "false");
  });
  dots.forEach((dot,i)=>dot.classList.toggle("active",i===activeSlide));
  const id = slides[activeSlide].dataset.id;
  const p = products[id];
  carousel.querySelector(".showcase-index").textContent = `${String(activeSlide+1).padStart(2,"0")} — ${String(slides.length).padStart(2,"0")}`;
  carousel.querySelector(".showcase-category").textContent = p.category;
  carousel.querySelector(".showcase-copy h3").textContent = p.name;
  carousel.querySelector(".showcase-description").textContent = p.description;
  carousel.querySelector(".showcase-price").textContent = money(p.price);
  carousel.querySelector(".showcase-add").dataset.add = id;
}
carousel.addEventListener("click",e=>{
  const add=e.target.closest("[data-add]");
  if(add){addToCart(add.dataset.add);return;}
  const slide=e.target.closest(".perfume-slide");
  if(slide){setActiveSlide(slides.indexOf(slide));showProduct(slide.dataset.id);return;}
  if(e.target.closest(".carousel-arrow.prev")) setActiveSlide(activeSlide-1);
  if(e.target.closest(".carousel-arrow.next")) setActiveSlide(activeSlide+1);
  const dot=e.target.closest("[data-go]");
  if(dot) setActiveSlide(Number(dot.dataset.go));
});
carousel.addEventListener("touchstart",e=>{touchStartX=e.changedTouches[0].screenX;},{passive:true});
carousel.addEventListener("touchend",e=>{
  const dx=e.changedTouches[0].screenX-touchStartX;
  if(Math.abs(dx)>40) setActiveSlide(activeSlide+(dx<0?1:-1));
},{passive:true});
setActiveSlide(0);
document.querySelector(".cart-items").addEventListener("click",e=>{
  const qty=e.target.closest("[data-qty]");
  const remove=e.target.closest("[data-remove]");
  if(qty){const item=cart.find(x=>x.id===qty.dataset.qty);item.qty+=Number(qty.dataset.change);if(item.qty<=0)cart=cart.filter(x=>x!==item);renderCart();}
  if(remove){cart=cart.filter(x=>x.id!==remove.dataset.remove);renderCart();}
});
const modal=document.querySelector(".modal-backdrop");
function productMarkup(id) {
  const p = products[id];
  return `<img src="${p.image}" alt="${p.name}" style="max-width:90%;max-height:420px;object-fit:contain;border-radius:10px;">`;
}
function showProduct(id){
  const p=products[id];modal.dataset.id=id;
  modal.querySelector(".modal-bottle-mount").innerHTML=productMarkup(id);
  modal.querySelector(".modal-number").textContent="PUFF HOUSE / "+id;
  modal.querySelector(".modal-object-number").textContent=id;
  modal.querySelector(".modal-category").textContent=p.category;
  modal.querySelector("h2").textContent=p.name;
  modal.querySelector(".modal-description").textContent=p.description;
  modal.querySelector(".modal-notes").textContent=p.notes;
  modal.querySelector(".modal-price").textContent=money(p.price);
  modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";}
modal.querySelector(".modal-close").addEventListener("click",closeModal);
modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
modal.querySelector(".modal-add").addEventListener("click",()=>{addToCart(modal.dataset.id);closeModal();});
document.querySelector(".checkout-button").addEventListener("click",()=>notify("Esta tienda es una demo conceptual: no procesa pagos."));

document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll(".filter").forEach(b=>b.classList.remove("active"));button.classList.add("active");
  const category=button.dataset.filter;
  const matching=slides.map((slide,i)=>({slide,i})).filter(({slide})=>{
    if(category==="all") return true;
    const f = products[slide.dataset.id].filter || "";
    return f.includes(category);
  });
  slides.forEach(slide=>slide.classList.toggle("filtered-out",!matching.some(x=>x.slide===slide)));
  if(matching.length) setActiveSlide(matching.some(x=>x.i===activeSlide)?activeSlide:matching[0].i);
}));
document.querySelector("#newsletterForm").addEventListener("submit",e=>{
  e.preventDefault();const email=document.querySelector("#email");
  document.querySelector(".newsletter-message").textContent="¡Gracias! "+email.value+" quedó en nuestra lista de novedades.";
  e.target.reset();
});
const menuToggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
menuToggle.addEventListener("click",()=>{
  const opened=nav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",opened);
});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");}));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeCart();closeModal();}});

const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}});
},{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
renderCart();

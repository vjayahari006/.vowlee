(() => {
 const header=document.getElementById('site-header');
 if(header) header.innerHTML=`<header class="topbar"><a class="brand" href="index.html"><img src="logo.png" alt="VOWLEE logo"><span>VOWLEE<small>THE ART OF SPECIAL MOMENTS</small></span></a><button class="menu-btn" id="menuBtn" aria-label="Open menu">☰</button><nav class="nav" id="nav"><a href="index.html">Home</a><a href="services.html">Experiences</a><a href="demos.html">Live demos</a><a href="pricing.html">Packages</a><a href="process.html">How it works</a><a href="contact.html">Contact</a><a href="order.html">Create your moment ↗</a></nav></header>`;
 const footer=document.getElementById('site-footer');
 if(footer) footer.innerHTML=`<footer class="footer"><div class="wrap footer-inner"><div><div class="brand"><img src="logo.png" alt=""><span>VOWLEE<small>THE ART OF SPECIAL MOMENTS</small></span></div><p class="muted">Personalised celebration websites, made with meaning.</p></div><div class="footer-links"><a href="services.html">Experiences</a><a href="demos.html">Demos</a><a href="order.html">Order</a><a href="admin.html">Studio login</a></div><div><small>+91 86107 04653<br>+91 70922 10880</small></div></div><div class="wrap muted" style="padding-top:30px;font-size:10px">© ${new Date().getFullYear()} VOWLEE · THE ART OF SPECIAL MOMENTS</div></footer>`;
 document.getElementById('menuBtn')?.addEventListener('click',()=>document.getElementById('nav')?.classList.toggle('open'));
 document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
})();

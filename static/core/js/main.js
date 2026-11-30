(() => {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobil menyu
  const menu = $(".menu-toggle");
  const nav = $(".nav");
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") !== "true";
      menu.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    });
    $$(".nav a").forEach(link => link.addEventListener("click", () => {
      menu.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      document.body.classList.remove("menu-open");
    }));
  }

  // Ichki sahifalarga animatsiyali o‘tish
  const wipe = $(".page-wipe");
  if (wipe && !reduceMotion) {
    $$(".nav a, .brand, .btn, .text-link, .arrow-link, .circle-link, .back-top").forEach(link => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || link.target === "_blank") return;
      const url = new URL(href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      link.addEventListener("click", event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        wipe.classList.add("wipe-out");
        window.setTimeout(() => { location.href = url.href; }, 520);
      });
    });
    window.addEventListener("pageshow", () => wipe.classList.remove("wipe-out"));
  }

  // GSAP ko‘rinish animatsiyalari
  if (window.gsap && !reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-title span", {y: 75, opacity: 0, rotate: 2, duration: 1.05, stagger: .13, ease: "power4.out", delay: .12});
    gsap.from(".hero-visual", {scale: .88, opacity: 0, duration: 1.35, ease: "power3.out", delay: .22});
    $$(".reveal").forEach(el => {
      gsap.fromTo(el, {y: 34, opacity: 0}, {y: 0, opacity: 1, duration: .85, ease: "power3.out",
        scrollTrigger: {trigger: el, start: "top 88%", once: true}});
    });
    $$(".feature-card").forEach((el, i) => gsap.fromTo(el, {y: 48, opacity: 0}, {y: 0, opacity: 1, duration: .8, delay: i * .1, ease: "power3.out", scrollTrigger: {trigger: el, start: "top 88%", once: true}}));
  } else {
    $$(".reveal").forEach(el => el.classList.add("is-visible"));
  }

  // Tugmalarga yengil magnit harakat
  if (!reduceMotion && window.matchMedia("(pointer:fine)").matches) {
    $$(".magnetic").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * .08}px, ${y * .12}px)`;
      });
      el.addEventListener("pointerleave", () => el.style.transform = "");
    });
  }

  // Bosh sahifadagi 3D shar: sudrab aylantirish + avtomatik aylanish + tiklash.
  const canvas = $("#hero-canvas");
  const autoButton = $("#orb-auto");
  const resetButton = $("#orb-reset");
  if (canvas && window.THREE) {
    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
      camera.position.z = 6.2;
      const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);

      const group = new THREE.Group();
      scene.add(group);

      // Silliq shar, ustida nozik geometrik to‘r.
      const sphereGeometry = new THREE.SphereGeometry(1.36, 72, 72);
      const sphereMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x9584ff, metalness: .62, roughness: .2,
        clearcoat: 1, clearcoatRoughness: .12, transmission: .05
      });
      const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
      group.add(sphere);

      const wire = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.372, 3),
        new THREE.MeshBasicMaterial({color: 0xd4ceff, wireframe: true, transparent: true, opacity: .105})
      );
      group.add(wire);

      const ring1 = new THREE.Mesh(
        new THREE.TorusGeometry(1.88, .009, 8, 180),
        new THREE.MeshBasicMaterial({color: 0x9b8aff, transparent: true, opacity: .68})
      );
      ring1.rotation.set(1.1, .25, .4);
      group.add(ring1);

      const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.08, .007, 8, 180),
        new THREE.MeshBasicMaterial({color: 0x61e8d7, transparent: true, opacity: .5})
      );
      ring2.rotation.set(.25, 1.05, -.35);
      group.add(ring2);

      scene.add(new THREE.AmbientLight(0xffffff, 1.25));
      const keyLight = new THREE.PointLight(0xa995ff, 38, 20);
      keyLight.position.set(3, 3, 4);
      scene.add(keyLight);
      const fillLight = new THREE.PointLight(0x53e5d4, 20, 20);
      fillLight.position.set(-3, -2, 3);
      scene.add(fillLight);

      let autoRotate = !reduceMotion;
      let dragging = false;
      let pointerId = null;
      let lastX = 0, lastY = 0;
      let velocityX = 0, velocityY = 0;
      let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
      const baseRotation = {x: -.12, y: .25};

      function updateControls() {
        if (!autoButton) return;
        autoButton.textContent = autoRotate ? "Avto aylanish: yoqilgan" : "Avto aylanish: o‘chiq";
        autoButton.setAttribute("aria-pressed", String(autoRotate));
        autoButton.classList.toggle("active", autoRotate);
      }
      if (autoButton) {
        updateControls();
        autoButton.addEventListener("click", () => {
          autoRotate = !autoRotate;
          updateControls();
        });
      }
      if (resetButton) {
        resetButton.addEventListener("click", () => {
          group.rotation.set(baseRotation.x, baseRotation.y, 0);
          velocityX = velocityY = 0;
          targetX = targetY = pointerX = pointerY = 0;
          autoRotate = true;
          updateControls();
          resetButton.classList.add("button-flash");
          window.setTimeout(() => resetButton.classList.remove("button-flash"), 350);
        });
      }

      canvas.addEventListener("pointerdown", event => {
        dragging = true;
        pointerId = event.pointerId;
        lastX = event.clientX;
        lastY = event.clientY;
        velocityX = velocityY = 0;
        canvas.classList.add("is-dragging");
        canvas.setPointerCapture(pointerId);
      });
      canvas.addEventListener("pointermove", event => {
        const rect = canvas.getBoundingClientRect();
        targetX = ((event.clientX - rect.left) / rect.width - .5) * .35;
        targetY = ((event.clientY - rect.top) / rect.height - .5) * .25;
        if (!dragging || event.pointerId !== pointerId) return;
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        group.rotation.y += dx * .008;
        group.rotation.x += dy * .008;
        velocityY = dx * .0009;
        velocityX = dy * .0009;
        lastX = event.clientX;
        lastY = event.clientY;
      });
      function stopDragging(event) {
        if (!dragging || (event && event.pointerId !== pointerId)) return;
        dragging = false;
        pointerId = null;
        canvas.classList.remove("is-dragging");
      }
      canvas.addEventListener("pointerup", stopDragging);
      canvas.addEventListener("pointercancel", stopDragging);
      canvas.addEventListener("lostpointercapture", stopDragging);
      canvas.addEventListener("pointerleave", () => { if (!dragging) targetX = targetY = 0; });

      function resize() {
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(1, rect.width);
        const height = Math.max(1, rect.height);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      resize();
      window.addEventListener("resize", resize, {passive: true});

      let frameId = 0;
      let paused = false;
      function animate() {
        if (paused) return;
        frameId = requestAnimationFrame(animate);
        pointerX += (targetX - pointerX) * .035;
        pointerY += (targetY - pointerY) * .035;
        if (autoRotate && !dragging) group.rotation.y += .0021;
        if (!dragging) {
          group.rotation.y += velocityY;
          group.rotation.x += velocityX;
          velocityX *= .94;
          velocityY *= .94;
          group.rotation.x += (baseRotation.x + pointerY - group.rotation.x) * .0018;
        }
        group.rotation.z += .00035;
        ring1.rotation.z += .0011;
        ring2.rotation.x += .0008;
        renderer.render(scene, camera);
      }
      animate();
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          paused = true;
          cancelAnimationFrame(frameId);
        } else if (paused) {
          paused = false;
          animate();
        }
      });
    } catch (error) {
      console.warn("3D sharni yuklab bo‘lmadi. Zaxira dizayn ko‘rsatiladi.", error);
    }
  } else if (autoButton) {
    autoButton.disabled = true;
    autoButton.textContent = "3D animatsiya mavjud emas";
  }

  // Muvaffaqiyat xabarini bir ozdan so‘ng yashirish.
  $$(".toast").forEach(toast => window.setTimeout(() => toast.classList.add("toast-out"), 4800));
})();

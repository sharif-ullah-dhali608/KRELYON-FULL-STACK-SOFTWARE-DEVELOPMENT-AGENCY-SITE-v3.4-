// ==========================================================
// ===         FULL CONTACT.JS CODE (FINAL)
// ==========================================================

 
document.addEventListener("DOMContentLoaded", () => {
  initializeContactCanvasAnimation();
  initializeContactScrollAnimation();
  initializeContactForm();
});

/*
 * ==================================
 * 1. CONTACT CANVAS "STRING" ANIMATION
 * ==================================
 */
function initializeContactCanvasAnimation() {
  const canvas = document.getElementById("contact-canvas");
  if (!canvas) {
    console.warn("Contact canvas not found, skipping animation.");
    return;
  }

  const ctx = canvas.getContext("2d");
  let particles = [];

  const particleCount = 60;
  const maxDistance = 120;
  const particleSpeed = 0.3;
  const particleColor = "rgba(255, 255, 255, 0.5)"; 
  const lineColor = "rgba(255, 255, 255, 0.08)";

  function setCanvasSize() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
  }

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * particleSpeed;
      this.vy = (Math.random() - 0.5) * particleSpeed;
      this.radius = Math.random() * 1.5 + 0.5;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = particleColor;
      ctx.fill();
    }
  }

  function init() {
    setCanvasSize();
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
  }

  function connect() {
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 0.5;
    for (let a = 0; a < particles.length; a++) {
      for (let b = a + 1; b < particles.length; b++) {
        const dx = particles[a].x - particles[b].x;
        const dy = particles[a].y - particles[b].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < maxDistance) {
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.update();
      p.draw();
    });
    connect();
    requestAnimationFrame(animate);
  }

  init();
  animate();
  window.addEventListener("resize", init);
}

/*
 * ==================================
 * 2. CONTACT SECTION "FADE IN" ANIMATION
 * ==================================
 */
function initializeContactScrollAnimation() {
  if (typeof gsap === "undefined") {
    console.error("GSAP not loaded, skipping contact scroll animation");
    return;
  }

  const gridLeft = document.querySelector(".contact-grid-left");
  const gridRight = document.querySelector(".contact-grid-right");

  if (!gridLeft || !gridRight) return;

  const children = [gridLeft, gridRight];

  gsap.set(children, { opacity: 0, y: 30 });

  gsap.to(children, {
    opacity: 1,
    y: 0,
    stagger: 0.2, 
    duration: 0.8,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".contact-section",
      start: "top 60%", 
      toggleActions: "play none none none", 
    },
  });
}

/*
 * =========================================================
 * 3. ADVANCED CONTACT FORM LOGIC 
 * =========================================================
 */
function initializeContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return; 

    const successModal = document.getElementById("success-modal");
    const errorModal = document.getElementById("error-modal");
    const submitButton = form.querySelector('button[type="submit"]');

    const errorTextElement = errorModal ? errorModal.querySelector('p') : null;
    const requiredFields = document.querySelectorAll('#contact-form [required]');

    // --- Modal Helper Functions ---
    function openModal(modal) { 
        if (modal) {
            modal.classList.add("is-visible"); 
        }
    }
    
    function displayError(message) {
        if (errorTextElement) {
            errorTextElement.textContent = message.substring(0, 300) || "An unexpected error occurred."; 
        }
        openModal(errorModal);
    }
    
    // Add event listeners to close buttons on the modals
    document.querySelectorAll('.modal-close, .modal-button').forEach(el => {
        el.addEventListener('click', () => {
            const targetId = el.getAttribute('data-target') || el.closest('.modal-overlay').id;
            const modal = document.getElementById(targetId);
            if(modal) {
                modal.classList.remove("is-visible");
            }
        });
    });


    // --- Validation ---
    function validateForm() {
        let isValid = true;
        document.querySelectorAll('.form-group').forEach(el => el.classList.remove('is-invalid'));

        requiredFields.forEach(input => {
            let isFieldValid = true;
            const value = input.value.trim();

            if (value === "") {
                isFieldValid = false;
            } 
            else if (input.id === 'email' && !/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/.test(value)) {
                 isFieldValid = false;
            }
            if (input.tagName === 'SELECT' && value === "") {
                 isFieldValid = false;
            }

            if (!isFieldValid) {
                isValid = false;
                input.closest('.form-group').classList.add('is-invalid');
            }
        });

        if (!isValid) {
            displayError("Please check the form and fill out all required fields marked in red.");
        }

        return isValid;
    }

    // === 4. Form Submit Handler (The Core Fetch Logic) ===
    form.addEventListener("submit", async function(event) {
        event.preventDefault(); 
        
        if (!validateForm()) {
            return;
        }
        
        const originalButtonText = submitButton.textContent;
        submitButton.textContent = "Submitting...";
        submitButton.disabled = true;

        const formData = new FormData(form);

        try {
            const response = await fetch('contact.php', {
                method: 'POST',
                body: formData 
            });
            
            const resultText = await response.text();
            
            if (!response.ok || resultText.includes("Error:")) {
                const errorMessage = resultText.includes("Error:") 
                    ? resultText.replace("Error: ", "") 
                    : "An unexpected server error occurred. Check PHP configuration.";
                displayError(errorMessage);
                
            } else if (resultText.includes("Success:")) {
                openModal(successModal);
                form.reset(); 
                document.querySelectorAll('.form-group').forEach(el => el.classList.remove('is-invalid'));
                
            } else {
                displayError("Submission failed: Received blank or unexpected response from server.");
            }

        } catch (error) {
            console.error("Network or Fetch Error:", error);
            displayError("Network connection error. Check XAMPP/server status.");
        } finally {
            submitButton.textContent = originalButtonText;
            submitButton.disabled = false;
        }
    });
}
       /* --- JAVASCRIPT --- */

      /* Reads the job title from the URL */
      function populateJobTitle() {
        try {
          // This path logic is tricky. Let's find the page name.
          const pathSegments = window.location.pathname.split('/').filter(Boolean);
          // The last part of the URL, e.g., "job-frontend-developer"
          const jobSlug = pathSegments[pathSegments.length - 1]; 
          
          const jobFieldDisplay = document.getElementById("job-title-display");
          const jobFieldHidden = document.getElementById("job-title-hidden");

          if (!jobFieldDisplay || !jobFieldHidden) return;

          let displayTitle = "General Application";
          
          // Match the folder name
          if (jobSlug === "job-frontend-developer") {
            displayTitle = "Senior Frontend Developer";
          } else if (jobSlug === "job-ui-ux") {
            displayTitle = "UI/UX Designer";
          } else if (jobSlug === "job-pm") {
            displayTitle = "Project Manager (Fintech)";
          }

          jobFieldDisplay.value = displayTitle;
          jobFieldHidden.value = displayTitle;
        } catch (e) {
          console.error("Error populating job title:", e);
        }
      }

      /* Updates the file input text */
      function setupFileInput() {
        try {
          const fileInput = document.getElementById("resume");
          if (!fileInput) return;
          const fileText = document.querySelector(".file-upload-wrapper span");
          fileInput.addEventListener("change", () => {
            if (fileInput.files.length > 0) {
              fileText.innerHTML = `<strong>${fileInput.files[0].name}</strong>`;
            } else {
              fileText.innerHTML = `Drag & Drop or <strong>Browse File</strong>`;
            }
          });
        } catch (e) {
          console.error("Error setting up file input:", e);
        }
      }

      /* --- [CORRECTED] MODAL & FORM SCRIPT (ONLY ONE) --- */
      function setupApplicationForm() {
        const form = document.getElementById("application-form");
        const submitButton = form.querySelector(".btn-submit");

        // Get Modals
        const successModal = document.getElementById("success-modal");
        const errorModal = document.getElementById("error-modal");

        // Get Modal Close Buttons
        const closeSuccessModalBtn = document.getElementById("close-success-modal");
        const closeErrorModalBtn = document.getElementById("close-error-modal");
        const closeErrorModalBtn2 = document.getElementById("close-error-modal-btn");

        // Get Error Message Paragraph
        const errorMessageP = document.getElementById("error-message");

        // Get Form Inputs
        const fullNameInput = document.getElementById("full-name");
        const emailInput = document.getElementById("email");
        const portfolioInput = document.getElementById("portfolio");
        const resumeInput = document.getElementById("resume");
        const resumeWrapper = document.getElementById("resume-wrapper");

        if (!form || !successModal || !errorModal || !submitButton) {
          console.error("Form, modals, or submit button not found!");
          return;
        }

        // --- Modal Helper Functions ---
        function showSuccessModal() {
          successModal.classList.add("open");
        }
        function hideSuccessModal() {
          successModal.classList.remove("open");
        }
        function showErrorModal(message) {
          errorMessageP.textContent = message;
          errorModal.classList.add("open");
        }
        function hideErrorModal() {
          errorModal.classList.remove("open");
        }
        function clearErrors() {
          form
            .querySelectorAll(".invalid")
            .forEach((el) => el.classList.remove("invalid"));
        }
        
        // --- This is the main form submission logic ---
        form.addEventListener("submit", async function (event) {
          event.preventDefault(); // Always stop the default submission
          clearErrors(); // Clear old errors

          // --- 1. VALIDATION CHECK ---
          if (!fullNameInput.checkValidity()) {
            fullNameInput.classList.add("invalid");
            showErrorModal(fullNameInput.title || "Please enter a valid name.");
            return;
          }
          if (!emailInput.checkValidity()) {
            emailInput.classList.add("invalid");
            showErrorModal("Please enter a valid email address.");
            return;
          }
          if (portfolioInput.value && !portfolioInput.checkValidity()) {
            portfolioInput.classList.add("invalid");
            showErrorModal(portfolioInput.title || "Please enter a valid URL.");
            return;
          }
          if (resumeInput.files.length === 0) {
            resumeWrapper.classList.add("invalid");
            showErrorModal("Please upload your resume.");
            return;
          }

          // --- 2. IF VALID, SEND TO SERVER ---
          
          // Show loading state
          const originalButtonText = submitButton.textContent;
          submitButton.textContent = "Submitting...";
          submitButton.disabled = true;

          // Get Form Data (FormData is needed for file uploads)
          const formData = new FormData(form);

          try {
            // [THIS IS THE FIX]
            // Send the data to your apply.php script.
            const response = await fetch('/KRELYON-V3/apply.php', {
                method: 'POST',
                body: formData 
            });

            // Get the plain text response from apply.php
            const resultText = await response.text();

            // Check if the server response was an error
            if (!response.ok) {
                // If response is not OK, show the server's error message
                showErrorModal(resultText || "Server error. Please try again.");
                return; 
            }

            // --- 3. HANDLE SUCCESS ---
            showSuccessModal();
            
            // Reset the form
            form.reset();
            const fileText = document.querySelector(".file-upload-wrapper span");
            if (fileText) {
              fileText.innerHTML = `Drag & Drop or <strong>Browse File</strong>`;
            }

          } catch (error) {
            // --- 4. HANDLE NETWORK ERROR ---
            console.error('Fetch Error:', error);
            showErrorModal("Network error. Please check your connection and try again.");
          } finally {
            // --- 5. RESET BUTTON ---
            submitButton.textContent = originalButtonText;
            submitButton.disabled = false;
          }
        });
        
        // --- Modal Close Listeners ---
        closeSuccessModalBtn.addEventListener("click", hideSuccessModal);
        closeErrorModalBtn.addEventListener("click", hideErrorModal);
        closeErrorModalBtn2.addEventListener("click", hideErrorModal);
        successModal.addEventListener(
          "click",
          (e) => e.target === successModal && hideSuccessModal()
        );
        errorModal.addEventListener(
          "click",
          (e) => e.target === errorModal && hideErrorModal()
        );
      }
      /* --- [END] SCRIPT --- */

      /* --- Page Load Animations --- */
      function runPageAnimations() {
        if (typeof gsap === "undefined") {
          console.error("GSAP failed to load. Skipping animations.");
          document.getElementById("main-content").style.visibility = "visible";
          document.getElementById("main-header").style.opacity = "1";
          document.querySelector(".apply-hero-content").style.opacity = "1";
          return;
        }

        gsap.registerPlugin(ScrollTrigger);

        const tl = gsap.timeline();
        tl.to(document.getElementById("preloader-circle"), {
          scale: 1,
          duration: 0.5,
          ease: "power2.out",
        })
          .to(document.getElementById("preloader-circle"), {
            scale: 50,
            duration: 1.5,
            ease: "power3.inOut",
          })
          .to(
            document.getElementById("preloader-bg"),
            {
              opacity: 0,
              duration: 1,
              onComplete: () =>
                (document.getElementById("preloader-bg").style.display =
                  "none"),
            },
            "-=1.5"
          )
          .to(
            document.getElementById("preloader-circle"),
            {
              opacity: 0,
              duration: 1,
              onComplete: () => {
                document.getElementById("preloader-circle").style.display =
                  "none";
                document.getElementById("main-content").style.visibility =
                  "visible";
              },
            },
            "-=1"
          )
          .to(
            document.getElementById("main-header"),
            { opacity: 1, duration: 1 },
            "-=0.5"
          )
          .to(
            ".apply-hero-content",
            { opacity: 1, y: 0, duration: 1, ease: "power3.out" },
            "-=0.5"
          )
          .from(
            ".form-container",
            { opacity: 0, y: 30, duration: 0.8, ease: "power3.out" },
            "-=0.5"
          );

        ScrollTrigger.create({
          start: "top -80",
          end: 99999,
          toggleClass: {
            className: "scrolled-nav",
            targets: "#main-header",
          },
        });
      }

      window.addEventListener("load", () => {
        runPageAnimations();
        populateJobTitle();
        setupFileInput();
        setupApplicationForm();
      });
 
(function () {
  "use strict";

  console.log("Verify Fitment JS loaded - COMPLETE FIXED VERSION");

  /* ===========================
       CUSTOM SELECT CLASS - SAME AS FITMENT WIDGET
    =========================== */
  class CustomSelect {
    constructor(container, options = {}) {
      this.container = typeof container === 'string' 
        ? document.querySelector(container) 
        : container;
      
      if (!this.container) {
        console.error('CustomSelect: Container element not found');
        return;
      }

      this.options = {
        onChange: null,
        allowClear: false,
        searchable: true,
        ...options
      };

      this.init();
    }

    init() {
      // Get elements
      this.wrapper = this.container;
      this.containerEl = this.wrapper.querySelector('.custom-select-container');
      this.trigger = this.wrapper.querySelector('.custom-select-trigger');
      this.dropdown = this.wrapper.querySelector('.custom-select-dropdown');
      this.nativeSelect = this.wrapper.querySelector('.custom-select-native');
      this.triggerText = this.wrapper.querySelector('.custom-select-trigger-text');
      this.searchInput = this.wrapper.querySelector('.custom-select-search-input');
      this.optionsContainer = this.wrapper.querySelector('.custom-select-options');
      this.optionsList = this.wrapper.querySelectorAll('.custom-select-option');
      
      // Store placeholder
      if (this.trigger) {
        this.placeholder = this.triggerText?.textContent || 'Select option';
        this.trigger.dataset.placeholder = this.placeholder;
      }
      
      // State
      this.isOpen = false;
      this.selectedValue = '';
      this.selectedLabel = '';

      // Bind methods
      this.toggleDropdown = this.toggleDropdown.bind(this);
      this.closeDropdown = this.closeDropdown.bind(this);
      this.handleTriggerClick = this.handleTriggerClick.bind(this);
      this.handleOptionClick = this.handleOptionClick.bind(this);
      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.handleClickOutside = this.handleClickOutside.bind(this);
      this.handleSearch = this.handleSearch.bind(this);

      // Initialize
      this.attachEvents();
      this.setupAccessibility();
    }

    attachEvents() {
      // Trigger click
      this.trigger.addEventListener('click', this.handleTriggerClick);
      
      // DIRECT event listeners on each option
      this.addOptionListeners();

      // Search input
      if (this.searchInput) {
        this.searchInput.addEventListener('input', this.handleSearch);
        this.searchInput.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            this.closeDropdown();
          }
          e.stopPropagation();
        });
      }

      // Global events
      document.addEventListener('click', this.handleClickOutside);
      document.addEventListener('keydown', this.handleKeyDown);
    }

    addOptionListeners() {
      this.optionsList.forEach(option => {
        option.removeEventListener('click', this.handleOptionClick);
        option.addEventListener('click', this.handleOptionClick);
      });
    }

    setupAccessibility() {
      // ARIA attributes
      this.trigger.setAttribute('aria-expanded', 'false');
      this.trigger.setAttribute('aria-label', 'Select an option');
      this.trigger.setAttribute('aria-haspopup', 'listbox');
      
      if (this.dropdown) {
        this.dropdown.setAttribute('role', 'listbox');
      }

      // Set initial ARIA for options
      this.optionsList.forEach((option, index) => {
        option.setAttribute('role', 'option');
        option.setAttribute('tabindex', '-1');
        option.setAttribute('aria-selected', 'false');
        if (index === 0) {
          option.setAttribute('id', `${this.wrapper.dataset.selectId || 'custom-select'}-option-${index}`);
        }
      });
    }

    handleTriggerClick(e) {
      e.preventDefault();
      e.stopPropagation();
      this.toggleDropdown();
    }

    handleOptionClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const option = e.currentTarget;
      const value = option.dataset.value;
      const label = option.textContent.trim();

      if (option.classList.contains('disabled')) {
        return;
      }

      console.log('Option clicked:', value, label);
      
      this.setValue(value, label);
      this.closeDropdown();

      // Trigger onChange callback
      if (typeof this.options.onChange === 'function') {
        this.options.onChange({ value, label, originalEvent: e });
      }
    }

    handleKeyDown(e) {
      // Close on Escape
      if (e.key === 'Escape' && this.isOpen) {
        this.closeDropdown();
        e.preventDefault();
      }

      // Navigate with arrow keys when open
      if (this.isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        this.navigateOptions(e.key);
      }

      // Enter key on focused option
      if (this.isOpen && e.key === 'Enter') {
        e.preventDefault();
        const focusedOption = this.dropdown.querySelector('.custom-select-option.focused');
        if (focusedOption && !focusedOption.classList.contains('disabled')) {
          this.handleOptionClick({ currentTarget: focusedOption });
        }
      }
    }

    handleClickOutside(e) {
      if (!this.containerEl.contains(e.target) && this.isOpen) {
        this.closeDropdown();
      }
    }

    handleSearch(e) {
      const searchTerm = e.target.value.toLowerCase();
      
      this.optionsList.forEach(option => {
        const text = option.textContent.toLowerCase();
        const shouldShow = text.includes(searchTerm);
        option.style.display = shouldShow ? 'block' : 'none';
      });

      // Show/hide no results message
      const hasVisibleOptions = Array.from(this.optionsList).some(
        opt => opt.style.display !== 'none' && !opt.classList.contains('disabled')
      );

      let noResultsEl = this.dropdown.querySelector('.custom-select-no-results');
      
      if (!hasVisibleOptions) {
        if (!noResultsEl) {
          noResultsEl = document.createElement('div');
          noResultsEl.className = 'custom-select-option disabled custom-select-no-results';
          noResultsEl.textContent = 'No results found';
          noResultsEl.setAttribute('role', 'option');
          this.optionsContainer.appendChild(noResultsEl);
        }
      } else if (noResultsEl) {
        noResultsEl.remove();
      }
    }

    navigateOptions(direction) {
      const visibleOptions = Array.from(this.optionsList)
        .filter(opt => opt.style.display !== 'none' && !opt.classList.contains('disabled'));
      
      if (visibleOptions.length === 0) return;

      // Remove focused class from all options
      visibleOptions.forEach(opt => opt.classList.remove('focused'));

      // Find current focused index
      const currentIndex = visibleOptions.findIndex(opt => opt.classList.contains('focused'));
      
      let nextIndex;
      if (direction === 'ArrowDown') {
        nextIndex = currentIndex < visibleOptions.length - 1 ? currentIndex + 1 : 0;
      } else {
        nextIndex = currentIndex > 0 ? currentIndex - 1 : visibleOptions.length - 1;
      }

      // Add focus to next option
      visibleOptions[nextIndex].classList.add('focused');
      visibleOptions[nextIndex].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    toggleDropdown() {
      this.isOpen ? this.closeDropdown() : this.openDropdown();
    }

    openDropdown() {
      this.isOpen = true;
      this.trigger.setAttribute('aria-expanded', 'true');
      this.containerEl.classList.add('is-open');
      
      // Position dropdown
      const rect = this.trigger.getBoundingClientRect();
      this.dropdown.style.top = rect.height + 'px';
      
      // Focus search if available
      if (this.searchInput) {
        setTimeout(() => this.searchInput.focus(), 100);
      }

      // Reset search
      if (this.searchInput) {
        this.searchInput.value = '';
        this.optionsList.forEach(opt => opt.style.display = 'block');
      }

      // Remove any no results message
      const noResultsEl = this.dropdown.querySelector('.custom-select-no-results');
      if (noResultsEl) noResultsEl.remove();
    }

    closeDropdown() {
      this.isOpen = false;
      this.trigger.setAttribute('aria-expanded', 'false');
      this.containerEl.classList.remove('is-open');
      
      // Clear search
      if (this.searchInput) {
        this.searchInput.value = '';
        this.optionsList.forEach(opt => opt.style.display = 'block');
      }
    }

    setValue(value, label) {
      this.selectedValue = value;
      this.selectedLabel = label || value;

      // Update trigger text
      if (this.triggerText) {
        this.triggerText.textContent = this.selectedLabel || this.placeholder;
      }

      // Update native select
      if (this.nativeSelect) {
        this.nativeSelect.value = value || '';
        this.nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }

      // Update selected state in options
      this.optionsList.forEach(option => {
        if (option.dataset.value === value) {
          option.classList.add('selected');
          option.setAttribute('aria-selected', 'true');
        } else {
          option.classList.remove('selected');
          option.setAttribute('aria-selected', 'false');
        }
      });
    }

    getValue() {
      return {
        value: this.selectedValue,
        label: this.selectedLabel
      };
    }

    reset() {
      this.setValue('', this.placeholder);
    }

    disable(disabled = true) {
      if (disabled) {
        this.containerEl.classList.add('is-disabled');
        this.trigger.setAttribute('disabled', 'disabled');
        this.trigger.setAttribute('aria-disabled', 'true');
        this.trigger.style.pointerEvents = 'none';
        this.trigger.style.opacity = '0.6';
      } else {
        this.containerEl.classList.remove('is-disabled');
        this.trigger.removeAttribute('disabled');
        this.trigger.setAttribute('aria-disabled', 'false');
        this.trigger.style.pointerEvents = '';
        this.trigger.style.opacity = '';
      }
    }

    setLoading(loading = true) {
      if (loading) {
        this.containerEl.classList.add('is-loading');
        this.trigger.setAttribute('aria-busy', 'true');
      } else {
        this.containerEl.classList.remove('is-loading');
        this.trigger.setAttribute('aria-busy', 'false');
      }
    }

    setOptions(options) {
      if (!this.optionsContainer) return;

      this.optionsContainer.innerHTML = '';

      options.forEach(opt => {
        const optionEl = document.createElement('div');
        optionEl.className = 'custom-select-option';
        optionEl.dataset.value = opt.value;
        optionEl.textContent = opt.label;
        optionEl.setAttribute('role', 'option');
        this.optionsContainer.appendChild(optionEl);
      });

      // Update options list reference
      this.optionsList = this.wrapper.querySelectorAll('.custom-select-option');
      
      // Re-attach ARIA attributes
      this.optionsList.forEach((option, index) => {
        option.setAttribute('role', 'option');
        option.setAttribute('tabindex', '-1');
        option.setAttribute('aria-selected', 'false');
      });

      // RE-ATTACH CLICK LISTENERS - CRITICAL
      this.addOptionListeners();
    }

    destroy() {
      // Remove event listeners
      this.trigger.removeEventListener('click', this.handleTriggerClick);
      document.removeEventListener('click', this.handleClickOutside);
      document.removeEventListener('keydown', this.handleKeyDown);
      
      if (this.searchInput) {
        this.searchInput.removeEventListener('input', this.handleSearch);
      }

      this.optionsList.forEach(option => {
        option.removeEventListener('click', this.handleOptionClick);
      });

      // Clean up
      this.container = null;
      this.wrapper = null;
      this.containerEl = null;
      this.trigger = null;
      this.dropdown = null;
      this.nativeSelect = null;
      this.triggerText = null;
      this.searchInput = null;
      this.optionsList = null;
    }
  }

  function initVerifyFitment(config) {
    console.log("Verify Fitment initializing with config:", config);

    if (!config) {
      console.error("No configuration provided to initVerifyFitment");
      return;
    }

    // ===========================
    // CONFIGURATION & DATA
    // ===========================
    const fitmentData = config.fitmentData;
    const productFitments = config.productFitments || [];
    const productId = config.productId;

    if (!fitmentData || !fitmentData.options_lookup) {
      console.error("Missing fitment data or options_lookup");
      return;
    }

    // Check if product has ANY fitment data
    // if (!productFitments || productFitments.length === 0) {
    //   console.log("Product has no fitment data - hiding widget completely");

    //   // Hide everything - widget and skeleton
    //   const wrapper = document.getElementById("verify-fitment-wrapper");
    //   const skeleton = document.getElementById("vf-skeleton-container");
    //   const widgetContainer = document.querySelector(
    //     ".verify-fitment-vertical-wrapper",
    //   );

    //   if (wrapper) wrapper.style.display = "none";
    //   if (skeleton) skeleton.style.display = "none";
    //   if (widgetContainer) widgetContainer.style.display = "none";

    //   // Also hide any parent containers that might be showing
    //   const allWidgetElements = document.querySelectorAll(
    //     '[class*="verify-fitment"], [class*="vf-"]',
    //   );
    //   allWidgetElements.forEach((el) => {
    //     if (el.id !== "vf-error-message" && el.id !== "vf-error-text") {
    //       el.style.display = "none";
    //     }
    //   });

    //   return; // Exit early, don't initialize the widget
    // }

    // Product HAS fitments - show skeleton while loading
    console.log("Product has fitments - showing skeleton while loading");

    // Get elements
    const skeleton = document.getElementById("vf-skeleton-container");
    const wrapper = document.getElementById("verify-fitment-wrapper");
    const widgetContainer = document.querySelector(
      ".verify-fitment-vertical-wrapper",
    );

    // Show skeleton
    if (skeleton) {
      skeleton.style.display = "block";
      skeleton.classList.remove("hidden");
    }

    // REMOVE HIDDEN CLASS FROM WRAPPER BUT KEEP IT HIDDEN VIA DISPLAY NONE
    if (wrapper) {
      wrapper.classList.remove("hidden"); // Remove the hidden class
      wrapper.style.display = "none"; // Hide it initially via display
    }

    if (widgetContainer) {
      widgetContainer.classList.remove("hidden");
      widgetContainer.style.display = "none";
    }

    const lookups = {
      makes: fitmentData.options_lookup.make || [],
      models: fitmentData.options_lookup.model || [],
      engines: fitmentData.options_lookup.engine || [],
      years: fitmentData.options_lookup.year || [],
    };

    const compressedRows = fitmentData.compressed_rows || [];

    // ===========================
    // DOM ELEMENTS
    // ===========================
    const elements = {
      modeButtons: document.querySelectorAll(".vf-vertical-btn"),
      contentAreas: document.querySelectorAll(
        ".vf-vertical-content, .vf-vertical-content-registration",
      ),
      titles: document.querySelectorAll(".vf-vertical-title"),
      browseErrorTooltip: document.getElementById("vf-browse-error-tooltip"),

      // Custom select wrappers
      makeSelect: document.getElementById("vf-make-select"),
      modelSelect: document.getElementById("vf-model-select"),
      engineSelect: document.getElementById("vf-engine-select"),
      yearSelect: document.getElementById("vf-year-select"),

      checkBtn: document.getElementById("vf-check"),

      plate: document.getElementById("vf-plate"),
      checkPlateBtn: document.getElementById("vf-check-plate"),
      clearPlateBtn: document.getElementById("vf-clear-plate"),

      resultContainer: document.getElementById("vf-result-container"),
      resultIcon: document.querySelector(".vf-result-icon"),
      successIcon: document.querySelector(".vf-success-icon"),
      errorIcon: document.querySelector(".vf-error-icon"),
      resultText: document.querySelector(".vf-result-text"),
      vehicleDetails: document.querySelector(".vf-vehicle-details"),
      changeVehicleBtn: document.getElementById("vf-change-vehicle"),
      browseBtn: document.getElementById("vf-browse-products"),
      resultPlateWrapper: document.getElementById("vf-result-plate-wrapper"),

      resultPlate: document.getElementById("vf-result-plate"),
      actionsRow: document.getElementById("vf-actions-row"),
      errorMessage: document.getElementById("vf-error-message"),
      errorMessageModel: document.getElementById("vf-error-message-model"),
      errorText: document.getElementById("vf-error-text"),
      errorTextModel: document.getElementById("vf-error-text-model"),
    };

    // ===========================
    // STATE MANAGEMENT
    // ===========================
    let currentMode =
      document.querySelector(".vf-vertical-btn.active")?.dataset.vfMode ||
      "registration";
    let currentVehicle = null;
    let savedVehicle = null;

    
    // ===========================
    // LOAD SAVED VEHICLE FROM LOCALSTORAGE
    // ===========================
    function loadSavedVehicle() {
      try {
        const savedVehicleData = localStorage.getItem("vehicle_fitment_active");
        if (savedVehicleData) {
          savedVehicle = JSON.parse(savedVehicleData);
          console.log("Loaded saved vehicle from localStorage:", savedVehicle);
          return savedVehicle;
        }
      } catch (error) {
        console.error("Error loading saved vehicle from localStorage:", error);
      }
      return null;
    }

    // ===========================
    // AUTO CHECK SAVED VEHICLE
    // ===========================
    function autoCheckSavedVehicle() {
      const saved = loadSavedVehicle();
      if (!saved) return;

      console.log("Auto-checking saved vehicle:", saved);

      // Hide plate wrapper since this is not a fresh registration check
      // if (elements.resultPlateWrapper) {
      //   elements.resultPlateWrapper.classList.add("hidden");
      // }

      //COMMENT ABOVE AND USE THIS TO SHOW INPUT BOX WHEN VERIFY WIDGET SUMMARY WE COME FROM BY REG SEARCH 

       if (elements.resultPlateWrapper) {
        if (saved.type === 'registration' && saved.registrationNumber) {
          elements.resultPlateWrapper.classList.remove("hidden");
          if (elements.resultPlate) {
            elements.resultPlate.value = saved.registrationNumber;
          }
        } else {
          elements.resultPlateWrapper.classList.add("hidden");
        }
      }

      // If saved vehicle already has make/model/year
      if (saved.make && saved.model && saved.year) {
        const vehicle = {
          make: saved.make,
          model: saved.model,
          engine: saved.engine || "",
          year: parseInt(saved.year) || 0,
        };

        const isCompatible = checkVehicleCompatibility(vehicle);

        const details = `${vehicle.make} ${vehicle.model}${vehicle.engine ? " " + vehicle.engine : ""} (${vehicle.year})`;

        if (isCompatible) {
          messaging.showResult(
            "compatible",
            "This product is compatible with your vehicle",
            details,
          );
        } else {
          messaging.showResult(
            "not-compatible",
            "This product is not compatible with your vehicle",
            details,
          );
        }
      }
    }

    // ===========================
    // VERIFICATION HELPER FUNCTIONS
    // ===========================
    function normalize(str) {
      return String(str || "")
        .replace(/,/g, "-")
        .replace(/\//g, "-")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");
    }

    function matchesField(productValue, selectedValue) {
      if (!productValue || !selectedValue) return false;
      return normalize(productValue).startsWith(normalize(selectedValue));
    }

    function parseYearRange(range) {
      if (!range) return null;

      // Format 1: "[1993,1999)" - exclusive upper bound (1993-1998)
      const exclusiveMatch = String(range).match(/\[(\d{4}),(\d{4})\)/);
      if (exclusiveMatch) {
        const start = Number(exclusiveMatch[1]);
        const rawEnd = Number(exclusiveMatch[2]);

        return {
          start: start,
          end: rawEnd,
          exclusiveUpper: false,
        };
      }

      // Format 2: "[1993,1999]" - inclusive upper bound (1993-1999)
      const inclusiveMatch = String(range).match(/\[(\d{4}),(\d{4})\]/);
      if (inclusiveMatch) {
        const start = Number(inclusiveMatch[1]);
        const end = Number(inclusiveMatch[2]);
        return {
          start: start,
          end: end,
          exclusiveUpper: false,
        };
      }

      // Format 3: "1993-1999" or "1993 - 1999"
      const dashMatch = String(range).match(/(\d{4})\s*-\s*(\d{4})/);
      if (dashMatch) {
        const start = parseInt(dashMatch[1], 10);
        const end = parseInt(dashMatch[2], 10);
        return {
          start: start,
          end: end,
          exclusiveUpper: false,
        };
      }

      // Format 4: single year "1999"
      const singleMatch = String(range).match(/^(\d{4})$/);
      if (singleMatch) {
        const year = parseInt(singleMatch[1], 10);
        return {
          start: year,
          end: year,
          exclusiveUpper: false,
        };
      }

      return null;
    }

    // ===========================
    // MESSAGING UTILITY
    // ===========================
    const messaging = {
      showError(message) {
        elements.errorText.textContent = message;
        elements.errorMessage.classList.remove("hidden");
        elements.errorMessage.classList.add("visible");

        setTimeout(() => {
          this.hideError();
        }, 3000);
      },
     showErrorModel(message) { 
      console.clear()
      console.log(message)
      console.log({e:elements.errorTextModel,em:elements.errorMessageModel})

        elements.errorTextModel.textContent = message;
        elements.errorMessageModel.classList.remove("hidden");
        elements.errorMessageModel.classList.add("visible");

        setTimeout(() => {
          this.hideErrorModel();
        }, 3000);
      },

      showBrowseError(message) {
        if (!elements.browseErrorTooltip) return;

        elements.browseErrorTooltip.textContent = message;
        elements.browseErrorTooltip.classList.remove("hidden");

        setTimeout(() => {
          elements.browseErrorTooltip.classList.add("hidden");
        }, 3000);
      },

      hideError() {
        elements.errorMessage.classList.add("hidden");
        elements.errorMessage.classList.remove("visible");
      },
        hideErrorModel() {
        elements.errorMessageModel.classList.add("hidden");
        elements.errorMessageModel.classList.remove("visible");
      },

      showResult(type, message, details = "") {

        if (elements.actionsRow && elements.browseBtn) {
  const browseVisible = !elements.browseBtn.classList.contains("hidden");

  if (browseVisible) {
    elements.actionsRow.classList.remove("vf-single-action");
  } else {
    elements.actionsRow.classList.add("vf-single-action");
  }
}


        // Hide both icons initially
        if (elements.successIcon) {
          elements.successIcon.classList.add("hidden");
        }
        if (elements.errorIcon) {
          elements.errorIcon.classList.add("hidden");
        }

        // Clear any text content from resultIcon
        elements.resultIcon.textContent = "";

        // Remove any existing loading/error text classes
        elements.resultIcon.classList.remove("vf-loading", "vf-error");

        // Show the appropriate icon based on type
        switch (type) {
          case "compatible":
            if (elements.successIcon) {
              elements.successIcon.classList.remove("hidden");
              const svg = elements.successIcon.querySelector("svg");
              if (svg) {
                svg.style.display = "block";
              }
            }
            break;

          case "not-compatible":
            if (elements.errorIcon) {
              elements.errorIcon.classList.remove("hidden");
              const svg = elements.errorIcon.querySelector("svg");
              if (svg) {
                svg.style.display = "block";
              }
            }
            break;

          case "loading":
            elements.resultIcon.classList.add("vf-loading");
            const loadingSpan = document.createElement("span");
            loadingSpan.className = "vf-loading-indicator";
            loadingSpan.textContent = "⟳";
            loadingSpan.style.cssText = `
              font-size: 24px;
              animation: spin 1s linear infinite;
              display: block;
              margin: 0 auto;
            `;
            elements.resultIcon.appendChild(loadingSpan);
            break;

          case "error":
            elements.resultIcon.classList.add("vf-error");
            const errorSpan = document.createElement("span");
            errorSpan.className = "vf-error-indicator";
            errorSpan.textContent = "!";
            errorSpan.style.cssText = `
              font-size: 24px;
              color: #C53030;
              display: block;
              margin: 0 auto;
            `;
            elements.resultIcon.appendChild(errorSpan);
            break;
        }

        // Set result container classes
        elements.resultContainer.className = "vf-result-container";
        elements.resultContainer.classList.add(type);
        elements.resultContainer.classList.add("visible");
        elements.resultContainer.classList.remove("hidden");

        elements.resultText.textContent = message;

        if (elements.browseBtn && elements.changeVehicleBtn) {
          if (type === "compatible") {
            elements.browseBtn.classList.add("hidden");
          } else if (type === "not-compatible") {
            elements.browseBtn.classList.remove("hidden");
          } else {
            elements.browseBtn.classList.add("hidden");
          }
        }

        // Handle details - can be string or HTML
        if (typeof details === "string") {
          if (details === "") {
            elements.vehicleDetails.style.display = "none";
            elements.vehicleDetails.textContent = "";
          } else {
            elements.vehicleDetails.style.display = "block";
            elements.vehicleDetails.textContent = details;
          }
        } else {
          elements.vehicleDetails.style.display = "block";
          elements.vehicleDetails.innerHTML = details;
        }

        // Hide all content areas
        elements.contentAreas.forEach((area) => {
          area.classList.remove("active");
          area.classList.add("hidden");
        });

        // Hide toggle buttons and header
        document.querySelector(".vf-vertical-toggle").classList.add("hidden");
        document.querySelector(".vf-vertical-header").classList.add("hidden");
      },

      showSelectionView() {
        // Hide result container
        elements.resultContainer.classList.add("hidden");
        elements.resultContainer.classList.remove("visible");
        localStorage.removeItem("vehicle_fitment_active");
localStorage.removeItem('vehicle_fitment_all_handles');
        // Clear any loading/error indicators from resultIcon
        elements.resultIcon.textContent = "";
        elements.resultIcon.classList.remove("vf-loading", "vf-error");

        // Remove any loading/error indicator elements
        const indicators = elements.resultIcon.querySelectorAll(
          ".vf-loading-indicator, .vf-error-indicator",
        );
        indicators.forEach((indicator) => indicator.remove());

        // Ensure both icons are hidden (they'll be shown when needed)
        if (elements.successIcon) {
          elements.successIcon.classList.add("hidden");
        }
        if (elements.errorIcon) {
          elements.errorIcon.classList.add("hidden");
        }

        // Show the current mode's content area
        const currentContent = document.querySelector(
          `[data-vf-content="${currentMode}"]`,
        );
        if (currentContent) {
          currentContent.classList.add("active");
          currentContent.classList.remove("hidden");
        }

        // Show header and toggle buttons
        document
          .querySelector(".vf-vertical-toggle")
          .classList.remove("hidden");
        document
          .querySelector(".vf-vertical-header")
          .classList.remove("hidden");

        this.hideError();
      },
    };

    // ===========================
    // CUSTOM SELECT INSTANCES
    // ===========================
    const customSelects = {};

    function initializeCustomSelects() {
      console.log("Initializing custom selects for verify fitment...");

      // Helper function to safely get wrapper
      const getWrapper = (element) => {
        if (!element) return null;
        return element.querySelector('.custom-select-wrapper');
      };

      // Initialize make select
      if (elements.makeSelect) {
        const wrapper = getWrapper(elements.makeSelect);
        if (wrapper) {
          console.log('Initializing make select');
          
          // First populate the native select
          const makeNativeSelect = wrapper.querySelector('.custom-select-native');
          if (makeNativeSelect) {
            makeNativeSelect.innerHTML = '<option value="">Make</option>';
            lookups.makes.forEach((make, index) => {
              const option = document.createElement('option');
              option.value = index;
              option.textContent = make;
              makeNativeSelect.appendChild(option);
            });
          }

          customSelects.make = new CustomSelect(wrapper, {
            onChange: ({ value }) => handleMakeChange(value)
          });
        }
      }

      // Initialize model select (initially disabled)
      if (elements.modelSelect) {
        const wrapper = getWrapper(elements.modelSelect);
        if (wrapper) {
          console.log('Initializing model select');
          const modelNativeSelect = wrapper.querySelector('.custom-select-native');
          if (modelNativeSelect) {
            modelNativeSelect.innerHTML = '<option value="">Model</option>';
          }
          
          customSelects.model = new CustomSelect(wrapper, {
            onChange: ({ value }) => handleModelChange(value)
          });
          if (customSelects.model) customSelects.model.disable(true);
        }
      }

      // Initialize engine select (initially disabled)
      if (elements.engineSelect) {
        const wrapper = getWrapper(elements.engineSelect);
        if (wrapper) {
          console.log('Initializing engine select');
          const engineNativeSelect = wrapper.querySelector('.custom-select-native');
          if (engineNativeSelect) {
            engineNativeSelect.innerHTML = '<option value="">Engine</option>';
          }
          
          customSelects.engine = new CustomSelect(wrapper, {
            onChange: ({ value }) => handleEngineChange(value)
          });
          if (customSelects.engine) customSelects.engine.disable(true);
        }
      }

      // Initialize year select (initially disabled)
      if (elements.yearSelect) {
        const wrapper = getWrapper(elements.yearSelect);
        if (wrapper) {
          console.log('Initializing year select');
          const yearNativeSelect = wrapper.querySelector('.custom-select-native');
          if (yearNativeSelect) {
            yearNativeSelect.innerHTML = '<option value="">Year</option>';
          }
          
          customSelects.year = new CustomSelect(wrapper, {
            onChange: ({ value }) => handleYearChange(value)
          });
          if (customSelects.year) customSelects.year.disable(true);
        }
      }

      console.log("Custom selects initialized:", Object.keys(customSelects));
    }

    // ===========================
    // DROPDOWN HANDLER FUNCTIONS
    // ===========================
    function handleMakeChange(makeIndex) {
      console.log("Make changed to value:", makeIndex);
      
      // Reset dependent selects
      if (customSelects.model) {
        customSelects.model.reset();
        customSelects.model.disable(true);
      }
      if (customSelects.engine) {
        customSelects.engine.reset();
        customSelects.engine.disable(true);
      }
      if (customSelects.year) {
        customSelects.year.reset();
        customSelects.year.disable(true);
      }

      if (!makeIndex) return;

      const modelIndices = new Set();
      compressedRows.forEach((row) => {
        const [m, mo] = row.split(" ").map(Number);
        if (m == makeIndex) modelIndices.add(mo);
      });

      // Update model select with new options
      if (customSelects.model) {
        const modelOptions = Array.from(modelIndices).map((i) => ({
          value: i.toString(),
          label: lookups.models[i] || `Model ${i}`,
        }));
        
        customSelects.model.setOptions(modelOptions);
        customSelects.model.disable(false);
      }
    }

    function handleModelChange(modelIndex) {
      console.log("Model changed to value:", modelIndex);
      
      // Reset dependent selects
      if (customSelects.engine) {
        customSelects.engine.reset();
        customSelects.engine.disable(true);
      }
      if (customSelects.year) {
        customSelects.year.reset();
        customSelects.year.disable(true);
      }

      if (!modelIndex) return;

      const makeValue = customSelects.make?.getValue().value;
      if (!makeValue) return;

      const engineIndices = new Set();
      compressedRows.forEach((row) => {
        const [m, mo, e] = row.split(" ").map(Number);
        if (m == makeValue && mo == modelIndex) {
          engineIndices.add(e);
        }
      });

      // Update engine select with new options
      if (customSelects.engine) {
        const engineOptions = Array.from(engineIndices).map((i) => ({
          value: i.toString(),
          label: lookups.engines[i] || `Engine ${i}`,
        }));
        
        customSelects.engine.setOptions(engineOptions);
        customSelects.engine.disable(false);
      }
    }

    function handleEngineChange(engineIndex) {
      console.log("Engine changed to value:", engineIndex);
      
      // Reset year select
      if (customSelects.year) {
        customSelects.year.reset();
        customSelects.year.disable(true);
      }

      if (!engineIndex) return;

      const makeValue = customSelects.make?.getValue().value;
      const modelValue = customSelects.model?.getValue().value;
      
      if (!makeValue || !modelValue) return;

      const yearsSet = new Set();
      compressedRows.forEach((row) => {
        const [m, mo, e, y] = row.split(" ").map(Number);
        if (m == makeValue && mo == modelValue && e == engineIndex) {
          const [start, end] = lookups.years[y].split("-").map(Number);
          for (let year = start; year <= end; year++) {
            yearsSet.add(year);
          }
        }
      });

      // Update year select with new options
      if (customSelects.year) {
        const yearOptions = Array.from(yearsSet)
          .sort((a, b) => b - a)
          .map((year) => ({
            value: year.toString(),
            label: year.toString(),
          }));
        
        customSelects.year.setOptions(yearOptions);
        customSelects.year.disable(false);
      }
    }

    function handleYearChange(year) {
      console.log("Year changed to value:", year);
      // Auto-verify if needed
    }

    function getSelectedVehicle() {
      const makeValue = customSelects.make?.getValue().value;
      const modelValue = customSelects.model?.getValue().value;
      const engineValue = customSelects.engine?.getValue().value;
      const yearValue = customSelects.year?.getValue().value;

      console.log("Getting selected vehicle:", { makeValue, modelValue, engineValue, yearValue });

      const makeIndex = makeValue ? parseInt(makeValue) : null;
      const modelIndex = modelValue ? parseInt(modelValue) : null;
      const engineIndex = engineValue ? parseInt(engineValue) : null;
      const year = yearValue ? parseInt(yearValue) : null;

      if (makeIndex === null || modelIndex === null || year === null) {
        return null;
      }

      return {
        makeIndex,
        modelIndex,
        engineIndex,
        year,
        make: lookups.makes[makeIndex],
        model: lookups.models[modelIndex],
        engine: engineIndex !== null ? lookups.engines[engineIndex] : null,
      };
    }

    // ===========================
    // MODE MANAGEMENT
    // ===========================
    const modeManager = {
      init() {
        if (!elements.modeButtons.length) {
          console.error("Mode buttons not found");
          return;
        }

        elements.modeButtons.forEach((btn) => {
          btn.addEventListener("click", (e) => {
            const mode = e.currentTarget.dataset.vfMode;
            this.switchMode(mode);
          });
        });
      },

      switchMode(mode) {
        currentMode = mode;

        const elem=document.querySelector('.vf-vertical-content-wrapper')
        if(mode==="registration"){
          if(elem) elem.classList.add("hidden")
        }else{
      elem.classList.remove("hidden")
      }
        // Update active button
        elements.modeButtons.forEach((btn) => {
          if (btn.dataset.vfMode === mode) {
            btn.classList.add("active");
          } else {
            btn.classList.remove("active");
          }
        });

        // Show correct content area
        elements.contentAreas.forEach((area) => {
          if (area.dataset.vfContent === mode) {
            area.classList.add("active");
            area.classList.remove("hidden");

            if (mode === "registration") {
              const regTitle = area.querySelector(
                ".vf-vertical-registration-title",
              );
              if (regTitle) {
                regTitle.classList.remove("hidden");
              }

              const regInput = area.querySelector(
                ".vf-vertical-input-container",
              );
              if (regInput) {
                regInput.classList.remove("hidden");
              }
            }
          } else {
            area.classList.remove("active");
            area.classList.add("hidden");

            if (area.dataset.vfContent === "registration") {
              const regTitle = area.querySelector(
                ".vf-vertical-registration-title",
              );
              if (regTitle) {
                regTitle.classList.add("hidden");
              }

              const regInput = area.querySelector(
                ".vf-vertical-input-container",
              );
              if (regInput) {
                regInput.classList.add("hidden");
              }
            }
          }
        });

        // Update title
        elements.titles.forEach((title) => {
          if (title.dataset.vfTitle === mode) {
            title.classList.add("active");
          } else {
            title.classList.remove("active");
          }
        });

        messaging.hideError();

        setTimeout(() => {
          if (mode === "model") {
            if (customSelects.make) {
              customSelects.make.trigger.focus();
            }
          } else if (mode === "registration") {
            if (elements.plate) elements.plate.focus();
          }
        }, 100);
      },
    };

    // ===========================
    // VERIFICATION FUNCTIONS
    // ===========================
    async function verifyByModel() {
      const vehicle = getSelectedVehicle();

      if (!vehicle) {
        messaging.showErrorModel("Please select Make, Model, and Year");
        return;
      }

      currentVehicle = vehicle;

      if (elements.resultPlateWrapper) {
        elements.resultPlateWrapper.classList.add("hidden");
      }

      // Show loading only when manually checking
      messaging.showResult(
        "loading",
        "Checking compatibility...",
        `${vehicle.make} ${vehicle.model}${vehicle.engine ? " " + vehicle.engine : ""} (${vehicle.year})`,
      );

      try {
        const isCompatible = checkVehicleCompatibility(vehicle);

        if (isCompatible) {
          messaging.showResult(
            "compatible",
            "This product is compatible with your vehicle",
            `${vehicle.make} ${vehicle.model}${vehicle.engine ? " " + vehicle.engine : ""} (${vehicle.year})`,
          );
        } else {
          messaging.showResult(
            "not-compatible",
            "This product is not compatible with your vehicle",
            `${vehicle.make} ${vehicle.model}${vehicle.engine ? " " + vehicle.engine : ""} (${vehicle.year})`,
          );
        }

        const vehicleActive = {
  makeIndex: vehicle.makeIndex,
  modelIndex: vehicle.modelIndex,
  engineIndex: vehicle.engineIndex !== null ? vehicle.engineIndex : undefined,
  year: vehicle.year,
  slug: `${vehicle.make}-${vehicle.model}`.replace(/\s+/g, '-').toLowerCase(),
  savedAt: Date.now()
};
localStorage.setItem('vehicle_fitment_active', JSON.stringify(vehicleActive));

const vehiclesDon = [{
  make: encodeURIComponent(vehicle.make || ''),
  model: encodeURIComponent(vehicle.model || ''),
  engine: encodeURIComponent(vehicle.engine || ''),
  year: encodeURIComponent(vehicle.year || '')
}];
localStorage.setItem('vehiclesDon', JSON.stringify(vehiclesDon));
      } catch (error) {
        console.error("Verification error:", error);
        messaging.showResult(
          "error",
          "Unable to verify compatibility. Please try again.",
          `${vehicle.make} ${vehicle.model}${vehicle.engine ? " " + vehicle.engine : ""} (${vehicle.year})`,
        );
      }
    }

    async function verifyByRegistration() {
      const plate = elements.plate.value.trim().toUpperCase();

      if (elements.resultPlateWrapper) {
        elements.resultPlateWrapper.classList.remove("hidden");
      }
      if (elements.resultPlate) {
        elements.resultPlate.value = plate;
      }

      if (elements.actionsRow) {
        elements.actionsRow.classList.remove("hidden");
      }
      if (!plate) {
        messaging.showError("Please enter a registration number");
        return;
      }

      if (!/^[A-Z0-9\s-]{1,10}$/.test(plate)) {
        messaging.showError(
          "Invalid registration format. Please enter a valid UK registration.",
        );
        return;
      }

    const vfLoadingTooltip = document.getElementById('vf-reg-loading-tooltip');
if (vfLoadingTooltip) vfLoadingTooltip.classList.remove('hidden');
      try {
        const data = await checkRegistrationFitment(plate, productId);

        if (data.success) {
          const vehicleDetails = data.vehicle || {};
          const make = vehicleDetails.make || "";
          const model = vehicleDetails.model || "";
          const engine = vehicleDetails.engine || "";
          const year = vehicleDetails.year || "";

          const compatibilityVehicle = {
            make: make,
            model: model,
            engine: engine,
            year: parseInt(year) || 0,
          };

          const isCompatible = checkVehicleCompatibility(compatibilityVehicle);

          let detailsHTML = `${make} ${model}${engine ? " " + engine : ""} (${year})`;

          if (isCompatible) {
            messaging.showResult(
              "compatible",
              "This product is compatible with your vehicle",
              detailsHTML,
            );
          } else {
            messaging.showResult(
              "not-compatible",
              "This product is not compatible with your vehicle",
              detailsHTML,
            );
          }
            const vehicleActive = {
  type: 'registration',
  registrationNumber: plate,
  make: make,
  model: model,
  engine: engine,
  rawCarName: `${make} ${model} ${engine}`,
  slug: `${make} ${model} ${engine}`.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
  savedAt: Date.now(),
  year: year
};
if (vfLoadingTooltip) vfLoadingTooltip.classList.add('hidden');
localStorage.setItem('vehicle_fitment_active', JSON.stringify(vehicleActive));

// vehiclesDon — same as performPlateSearch (raw Cartell response vehicles array)
localStorage.setItem('vehiclesDon', JSON.stringify(data.vehicles || [{ make, model, engine, year }]));
} else {
          if (vfLoadingTooltip) vfLoadingTooltip.classList.add('hidden');
          messaging.showError("Invalid number plate. Please enter a valid number.");
        }
      
} catch (error) {
        console.error("Registration verification error:", error);
        if (vfLoadingTooltip) vfLoadingTooltip.classList.add('hidden');
        messaging.showError("Unable to verify registration. Please try again.");
      }
    }

    async function checkRegistrationFitment(registrationNumber, productId) {
      try {
        const response = await fetch(
          "/apps/vehicle-lookup/registrationVerification",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              registrationNumber: registrationNumber,
              productId: productId,
            }),
          },
        );

        const data = await response.json();
        return data;
      } catch (error) {
        console.error("Error checking fitment:", error);
        throw error;
      }
    }

    // ===========================
    // COMPATIBILITY CHECK
    // ===========================
function checkVehicleCompatibility(vehicle) {
  const vehicleYear = parseInt(vehicle.year, 10);
  
  for (let i = 0; i < productFitments.length; i++) {
    const fitmentContainer = productFitments[i];
    const fitments = fitmentContainer.fitments || [];
    
    for (let j = 0; j < fitments.length; j++) {
      const fitment = fitments[j];
      
      // Check make, model, engine match (case-insensitive trim)
      if (String(fitment.make).trim().toLowerCase() === String(vehicle.make).trim().toLowerCase() &&
          String(fitment.model).trim().toLowerCase() === String(vehicle.model).trim().toLowerCase() &&
          String(fitment.engine).trim().toLowerCase() === String(vehicle.engine).trim().toLowerCase()) {
        
        const yearStr = String(fitment.year).trim();
        
        // Parse year range [2009,2015] - inclusive both ends
        const matches = yearStr.match(/\[?(\d+),(\d+)\]?/);
        
        if (matches) {
          const startYear = parseInt(matches[1], 10);
          const endYear = parseInt(matches[2], 10);
          
          // Check: vehicleYear >= startYear AND vehicleYear <= endYear
          if (vehicleYear >= startYear && vehicleYear <= endYear) {
            return true;
          }
        }
      }
    }
  }
  
  return false;
}
    // ===========================
    // EVENT LISTENERS
    // ===========================
    function setupEventListeners() {
      if (elements.checkBtn) {
        elements.checkBtn.addEventListener("click", () => {
          const vehicle = getSelectedVehicle();
          
          if (!vehicle) {
            messaging.showErrorModel("Please select Make, Model, and Year");
            return;
          }
          
          verifyByModel();
        });
      }

      if (elements.checkPlateBtn) {
        elements.checkPlateBtn.addEventListener("click", verifyByRegistration);
      }

      if (elements.clearPlateBtn) {
        elements.clearPlateBtn.addEventListener("click", () => {
          elements.plate.value = "";
          elements.plate.focus();
        });
      }

      if (elements.changeVehicleBtn) {
        elements.changeVehicleBtn.addEventListener("click", () => {
          messaging.showSelectionView();
        });
      }

      if (elements.plate) {
        elements.plate.addEventListener("keypress", (e) => {
          if (e.key === "Enter") {
            verifyByRegistration();
          }
        });
      }
    }

    //=================
    // Browse Button
    //=================
    if (elements.browseBtn) {
      elements.browseBtn.addEventListener("click", async function () {
        const reg = elements.resultPlate?.value?.trim();

        if (reg) {
          try {
            const response = await fetch(
              "/apps/vehicle-lookup/getCartellResponse",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ registrationNumber: reg }),
              },
            );

            const result = await response.json();

            if (!result.success || !result.vehicles?.length) {
              messaging.showBrowseError(
                "Unable to find compatible products for this vehicle.",
              );
              return;
            }

            const vehicle = result.vehicles[0];
            redirectToVehicleSearch(vehicle);
            return;
          } catch (error) {
            messaging.showBrowseError(
              "Something went wrong. Please try again.",
            );
            console.error("Cartell route error:", error);
            return;
          }
        }

        if (currentVehicle) {
          redirectToVehicleSearch({
            make: currentVehicle.make,
            model: currentVehicle.model,
            engine: currentVehicle.engine || "",
            year: currentVehicle.year,
          });
          return;
        }

        const savedVehicle = loadSavedVehicle();
        if (savedVehicle?.make && savedVehicle?.model && savedVehicle?.year) {
          redirectToVehicleSearch({
            make: savedVehicle.make,
            model: savedVehicle.model,
            engine: savedVehicle.engine || "",
            year: savedVehicle.year,
          });
          return;
        }
        messaging.showBrowseError("No vehicle selected.");
      });
    }

    // ----------------------------------
    // SHARED REDIRECT FUNCTION
    // ----------------------------------
    function getCollectionHandleFromURL() {
      const path = window.location.pathname;
      const match = path.match(/\/collections\/([^\/]+)/);
      return match ? match[1] : null;
    }

    // function redirectToVehicleSearch(vehicle) {
    //   const { make, model, engine, year } = vehicle;

    //   let productType = "";

    //   for (let i = 0; i < localStorage.length; i++) {
    //     const key = localStorage.key(i);

    //     if (key && key.startsWith("vehicle_filter_cache_")) {
    //       const raw = key.replace("vehicle_filter_cache_", "");

    //       try {
    //         const parsed = JSON.parse(raw);
    //         if (parsed["product-type"]) {
    //           productType = parsed["product-type"];
    //           break;
    //         }
    //       } catch (e) {}
    //     }
    //   }

    //   const params = new URLSearchParams({
    //     make: make || "",
    //     model: model || "",
    //     engine: engine || "",
    //     year: year || "",
    //   });

    //   if (productType) {
    //     params.append("product-type", productType);
    //   }
      
    //   let collection = JSON.parse(
    //     localStorage.getItem("vehicle_fitment_active") || "{}",
    //   );
    //   let url;
      
    //   if (!collection || !collection.collectionHandle) {
    //     const handleFromURL = getCollectionHandleFromURL();

    //     collection = {
    //       collectionHandle: handleFromURL,
    //     };
    //     if (!handleFromURL) {
    //       url = "/pages/car-parts";
    //     } else {
    //       url = `/collections/${collection?.collectionHandle}?${params.toString()}`;
    //     }
    //   }

    //   console.log("Redirecting to:", url);
    //   window.location.href = url;
    // }

    function redirectToVehicleSearch(vehicle) {
  const { make, model, engine, year } = vehicle;

  // Build the rawCarName slug the same way the garage widget does
  const rawCarName = `${make} ${model} ${engine}`;
  
  const slug = rawCarName
     .replace(/[^a-zA-Z0-9]+/g, '-') 
  .replace(/^-+|-+$/g, '');
  // Always save vehicle_fitment_active before redirecting
  // so the collection page / car-parts page can read it
  const vehicleData = {
    type: 'registration',
    make: make || '',
    model: model || '',
    engine: engine || '',
    year: year || '',
    rawCarName: rawCarName,
    slug: slug,
    makeIndex: null,
    modelIndex: null,
    engineIndex: null,
  };
  localStorage.setItem('vehicle_fitment_active', JSON.stringify(vehicleData));
localStorage.setItem('vehiclesDon', JSON.stringify([{
  make: encodeURIComponent(make || ''),
  model: encodeURIComponent(model || ''),
  engine: encodeURIComponent(engine || ''),
  year: encodeURIComponent(year || '')
}]));
  // Build vehicle URL params
  const params = new URLSearchParams({
    make: make || '',
    model: model || '',
    engine: engine || '',
    year: year || '',
  });

  // Determine destination collection handle:
  // 1. From vehicle_fitment_active.collectionHandle (already saved above, won't have it)
  // 2. From the current page URL if we're on a collection page
  // 3. Fallback to /pages/car-parts
  const handleFromURL = getCollectionHandleFromURL();
  let url;
  if (handleFromURL) {
    url = `/collections/${handleFromURL}?${params.toString()}`;
  } else {
    url = '/pages/car-parts';
  }

  console.log('Redirecting to:', url);
  window.location.href = url;
}
    // ===========================
    // HIDE SKELETON AND SHOW WIDGET AFTER LOADING
    // ===========================
    function showWidget() {
      // Hide skeleton
      const skeleton = document.getElementById("vf-skeleton-container");
      if (skeleton) skeleton.style.display = "none";

      // Show widget - set display block, class hidden is already removed
      const wrapper = document.getElementById("verify-fitment-wrapper");
      if (wrapper) wrapper.style.display = "block";

      const widgetContainer = document.querySelector(
        ".verify-fitment-vertical-wrapper",
      );
      if (widgetContainer) widgetContainer.style.display = "block";
    }

    // ===========================
    // LOAD SAVED VEHICLE INTO DROPDOWNS
    // ===========================
    function loadSavedVehicleIntoDropdowns() {
      const savedVehicle = loadSavedVehicle();
      if (!savedVehicle) return;

      console.log("Loading saved vehicle into dropdowns:", savedVehicle);

      // Set make
      if (savedVehicle.makeIndex !== undefined && customSelects.make) {
        const makeLabel = lookups.makes[savedVehicle.makeIndex] || '';
        customSelects.make.setValue(savedVehicle.makeIndex.toString(), makeLabel);
        
        // Trigger change event manually
        setTimeout(() => {
          handleMakeChange(savedVehicle.makeIndex.toString());
          
          // Set model
          if (savedVehicle.modelIndex !== undefined && customSelects.model) {
            setTimeout(() => {
              const modelLabel = lookups.models[savedVehicle.modelIndex] || '';
              customSelects.model.setValue(savedVehicle.modelIndex.toString(), modelLabel);
              
              // Trigger model change
              handleModelChange(savedVehicle.modelIndex.toString());
              
              // Set engine
              if (savedVehicle.engineIndex !== undefined && customSelects.engine) {
                setTimeout(() => {
                  const engineLabel = lookups.engines[savedVehicle.engineIndex] || '';
                  customSelects.engine.setValue(savedVehicle.engineIndex.toString(), engineLabel);
                  
                  // Trigger engine change
                  handleEngineChange(savedVehicle.engineIndex.toString());
                  
                  // Set year
                  if (savedVehicle.year !== undefined && customSelects.year) {
                    setTimeout(() => {
                      customSelects.year.setValue(savedVehicle.year.toString(), savedVehicle.year.toString());
                      
                      // Auto-verify
                      setTimeout(() => {
                        verifyByModel();
                      }, 200);
                    }, 100);
                  }
                }, 100);
              }
            }, 100);
          }
        }, 100);
      }
    }

    // ===========================
    // INITIALIZATION
    // ===========================
    function init() {
      
      initializeCustomSelects();
      modeManager.init();
      setupEventListeners();
      modeManager.switchMode(currentMode);

      // Show the widget after a short delay
      setTimeout(() => {
        showWidget();
      }, 500);

      // Load saved vehicle after dropdowns are initialized
      setTimeout(() => {
        loadSavedVehicleIntoDropdowns();
      }, 700);

      // Auto-check saved vehicle on PDP load
      setTimeout(() => {
        autoCheckSavedVehicle();
      }, 1000);


    }

    init();
  }

  // Make initVerifyFitment available globally
  if (typeof window !== "undefined") {
    window.initVerifyFitment = initVerifyFitment;
  }
})();
// custom modal functions ============================================
const Modal = {
    open({ title = "", body = "", footer = "" }) {
        document.getElementById("modal-title").innerHTML = title;
        document.getElementById("modal-body").innerHTML = body;
        document.getElementById("modal-footer").innerHTML = footer;
        document.getElementById("modal-overlay").classList.remove("hidden");
    },

    close() {
        document.getElementById("modal-overlay").classList.add("hidden");
    }
};

function openEditNodeModal() {
  Modal.open({
        title: "Edit Node",
        body: `
            <label>Display</label>
            <input id="edit-display" type="text" value="{{ node.label.display }}">

            <label>Description</label>
            <textarea id="edit-description">{{ node.label.description }}</textarea>
        `,
        footer: `
            <button onclick="Modal.close()">Cancel</button>
            <button onclick="submitNodeEdit()">Save</button>
        `
    });
}

function openDeleteNodeModal() {
    Modal.open({
        title: "Delete Node",
        body: `<p>Are you sure you want to delete this node?</p>`,
        footer: `
            <button onclick="Modal.close()">Cancel</button>
            <button onclick="submitNodeDelete()">Delete</button>
        `
    });
}
// END: custom modal functions ======================================

// Search table functions ===========================================
// updates the selected position in search table
function updateSelection() {
  const rows = document.querySelectorAll(".search-modal tbody tr");
  rows.forEach(r => r.classList.remove("selected"));
  if (rows.length > 0) {
    rows[selectedIndex].classList.add("selected");
    rows[selectedIndex].scrollIntoView({ block: "nearest" });
  }
}

// column resizing
function attachColumnResizing(table) {
  const headers = table.querySelectorAll("th.resizable");

  headers.forEach(header => {
    const handle = header.querySelector(".th-resize-handle");
    if (!handle) return;

    let startX, startWidth;

    handle.addEventListener("mousedown", e => {
      e.stopPropagation();  // prevent triggering sort
      e.preventDefault();

      startX = e.pageX;
      startWidth = header.offsetWidth;

      document.body.classList.add("resizing");

      const onMouseMove = e => {
        const newWidth = Math.max(40, startWidth + (e.pageX - startX));
        header.style.width = newWidth + "px";
      };

      const onMouseUp = () => {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
        document.body.classList.remove("resizing");
      };

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    });
  });
}

function closeSearchModal() {
  const modalEl = document.querySelector("#searchModal");
  const dummy = document.getElementById("openSearchModal");

  if (modalEl) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    // dummy.focus();
    modal.hide();
  }
}

// recent searches
function saveRecentSearch(q) {
  let list = JSON.parse(localStorage.getItem("recentSearches") || "[]");
  list = [q, ...list.filter(x => x !== q)].slice(0, 10);
  localStorage.setItem("recentSearches", JSON.stringify(list));
}

function loadRecentSearches() {
  const list = JSON.parse(localStorage.getItem("recentSearches") || "[]");
  const container = document.getElementById("searchModalResults");

  if (list.length === 0) {
    container.innerHTML = `<div class="text-muted p-3">No recent searches.</div>`;
    return;
  }

  container.innerHTML = list
    .map(q => `<div class="recent-search-item">${q}</div>`)
    .join("");
}

// arrow key navigation
let selectedIndex = 0;

// END: Search table functions =========================================================

// Mandator menu functions =============================================================
function initMandatorMenu() {
    const header = document.getElementById("mandator-header");
    const panel = document.getElementById("mandator-panel");

    if (!header || !panel) return;

    header.addEventListener("click", () => {
        panel.classList.toggle("open");
        header.classList.toggle("open");
    });

    // Close panel on mandator selection
    document.querySelectorAll(".mandator-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            panel.classList.remove("open");
        });
    });
}
// END: Mandator menu functions ==================================================

//  Toast functions ==============================================================
function showToast(message, level="info") {
  const container = document.getElementById("toast-container");

  const toast = document.createElement("div");
  toast.className = `toast ${level}`;

  const icons = {
    success: "bi-check-circle",
    error: "bi-exclamation-octagon",
    info: "bi-info-circle",
    warning: "bi-exclamation-triangle"
  };

  toast.innerHTML = `
    <i class="bi ${icons[level]}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Auto-dismiss after 3 seconds
  setTimeout(() => {
    toast.style.animation = "toast-out 0.25s forwards";
    setTimeout(() => toast.remove(), 250);
  }, 3000);
}
// END: Functions ================================================================

// Listeners =====================================================================

//  csrf token provider 
document.body.addEventListener('htmx:configRequest', function(event) {
  const csrfToken = document.querySelector('meta[name="csrf-token"]').content;
  event.detail.headers['X-CSRFToken'] = csrfToken;
});

document.body.addEventListener("toast", (e) => {
  const { message, level } = e.detail;
  // your toast system here
  showToast(message, level);
});

// Mandator menu ==================================================================
// Run after HTMX swaps the menu
document.body.addEventListener("htmx:afterSwap", (evt) => {
    if (evt.detail.target.classList.contains("mandator-accordion")) {
        initMandatorMenu();
    }
});

document.body.addEventListener("htmx:afterRequest", function(evt) {
    const path = evt.detail.requestConfig?.path;
    if (path && path.includes("set-mandator")) {
        console.log("set-mandator finished");
        htmx.trigger("body", "refreshMenu");
    }
});
// END: Mandator menu ====================================================================

// mandator view 
document.addEventListener("keydown", function (e) {
    const row = e.target.closest("tr[id^='mandator-']");
    if (!row) return;

    // ENTER = submit edit
    if (e.key === "Enter") {
        const saveBtn = row.querySelector("button[type='submit']");
        if (saveBtn) {
            e.preventDefault();
            saveBtn.click();
        }
    }

    // ESC = cancel edit
    if (e.key === "Escape") {
        const cancelBtn = row.querySelector("button.btn-secondary");
        if (cancelBtn) {
            e.preventDefault();
            cancelBtn.click();
        }
    }
});
document.addEventListener("keydown", function (e) {
    const row = e.target.closest("tr[id^='mandator-']");
    if (!row) return;

    // ENTER = submit
    if (e.key === "Enter") {
        const saveBtn = row.querySelector("button.btn-success");
        if (saveBtn) {
            e.preventDefault();
            saveBtn.click();
        }
    }

    // ESC = cancel
    if (e.key === "Escape") {
        const cancelBtn = row.querySelector("button.btn-secondary");
        if (cancelBtn) {
            e.preventDefault();
            cancelBtn.click();
        }
    }
});

//  end: mandator view ===================================================================

document.addEventListener("DOMContentLoaded", function() {
  const nodeTextModalEl = document.getElementById('nodeTextModal');
  const editModalEl = document.getElementById('editModal');

  // shimmer loading effect and spinner (show)
  document.body.addEventListener("htmx:beforeRequest", (event) => {

     // for node table
    if (event.detail.target.id === "main-content") {
      const nodeDetail = document.getElementById("nodeContainer");
      const shimmer = document.getElementById("nodeShimmer");  

      // show shimmer 
      if (shimmer) shimmer.classList.remove("d-none");
      if (nodeDetail) nodeDetail.classList.add("d-none");
    }   
  });

  // shimmer loading effect and spinner (hide) 
  document.body.addEventListener("htmx:afterSwap", (event) => {
    // for node table 
    if (event.detail.target.id === "main-content") {
      const nodeDetail = document.getElementById("nodeContainer");
      const shimmer = document.getElementById("nodeShimmer");
      // remove shimmer
      if (shimmer) shimmer.classList.add("d-none");
      if (nodeDetail) nodeDetail.classList.remove("d-none");
    }    
  });

  
  // modal listener for editing node text
  nodeTextModalEl.addEventListener('show.bs.modal', event => {
    const modal = event.target
    if (modal.id !== "nodeTextModal") return;

    const form = document.getElementById('editLabelForm');
    const button = event.relatedTarget;
    console.log('NodeTextModal.button: ', button)
    if (!button || !form) return;

    const nodeId = button.getAttribute('data-node-id');
    const display = button.getAttribute('data-label') || "";
    const description = button.getAttribute("data-info") || "";
    const baseUrl = nodeTextModalEl.getAttribute('data-update-url')
    const target = button.getAttribute("hx-target")

    postUrl = baseUrl.replace("0", nodeId);

    form.setAttribute('hx-post', postUrl);
    form.setAttribute('hx-target', target);
    console.log('posting request to: ', form.getAttribute('hx-post'), form.getAttribute('hx-target'));
    htmx.process(form);

    const container = document.getElementById('editNodeTextContainer');
    
    container.innerHTML = `
            <label>Display</label>
            <input name="display" id="edit-display" type="text" value="${display}">

            <label>Description</label>
            <textarea name="description" id="edit-description">"${description}"</textarea>`;
    
  }); 

  // modal listener for editing parameter values
  editModalEl.addEventListener('show.bs.modal', event => {
    if (event.target.id !== "editModal") return;
    
    const button = event.relatedTarget;
    const form = document.getElementById('editForm');
    if (!button || !form) return;
    console.log('modal and form present')

    const paramTypeDisplay = JSON.parse(document.getElementById("paramTypes").textContent);
    const nodeId = button.getAttribute('data-node-id');
    const field = button.getAttribute('data-field');
    const targetId = button.getAttribute('data-target-id');
    const type = button.getAttribute('data-type');
    const value = button.getAttribute('data-value') || "";
    const optionsRaw = button.getAttribute("data-options") || "";
    const options = optionsRaw ? optionsRaw.split("|") : [];
    const baseUrl = editModalEl.getAttribute('data-update-url')

    postUrl = baseUrl.replace("0", nodeId);

    // Default target logic
    let target = `#param-${field}`;
    if (targetId) {
      target = `#${targetId}`;
    }

    form.setAttribute('hx-post', postUrl);
    form.setAttribute('hx-target', target);
    console.log('posting request to: ', form.getAttribute('hx-post'), form.getAttribute('hx-target'));

    if (field === "type") {
      form.setAttribute("hx-target", "#parameter-block");
      form.setAttribute("hx-swap", "innerHTML");
    } else {
      form.removeAttribute("hx-swap");
    }
    console.log('posting request to: ', form.getAttribute('hx-post'), form.getAttribute('hx-target'));

    htmx.process(form);

    document.getElementById('editFieldName').value = field;
    const container = document.getElementById('editFieldContainer');
    container.innerHTML = "";

    // Branch by field name
    if (["value", "defaultvalue", "defaultvalueivu"].includes(field)) {
      if (type === "0") {
        container.innerHTML = `<input type="number" class="form-control" id="editFieldInput" name="editFieldInput" value="${value}">`;
      } else if (type === "1") {
        container.innerHTML = `<input type="text" class="form-control" id="editFieldInput" name="editFieldInput" value="${value}">`;
      } else if (type === "2") {
        container.innerHTML = `
          <div>
            <label><input type="radio" name="editFieldInput" value="True" ${value === "True" ? "checked" : ""}> True</label>
            <label><input type="radio" name="editFieldInput" value="False" ${value === "False" ? "checked" : ""}> False</label>
            <label><input type="radio" name="editFieldInput" value="None" ${value === "None" ? "checked" : ""}> None</label>
          </div>`;
      } else if (type === "3" || type === "4") {
        let html = '<div class="scrollable-options"><div class="container-fluid"><div class="row g-3">';
        const selectedValues = value.split("|");

        options.forEach((opt, idx) => {
          const inputId = `option-${idx}`;
          const checked = (type === "3") ? (opt === value) : selectedValues.includes(opt);
          html += `
            <div class="col-6 col-md-4">
              <div class="form-check selectable-option">
                <input class="form-check-input" type="${type === "3" ? "radio" : "checkbox"}"
                      id="${inputId}" name="editFieldInput" value="${opt}" ${checked ? "checked" : ""}>
                <label class="form-check-label" for="${inputId}">${opt}</label>
              </div>
            </div>`;
        });

        html += '</div></div></div>';
        container.innerHTML = html;
      }
    } else if (field === "type") {
      // Build a select with human-readable labels
      const typeOptions = Object.entries(paramTypeDisplay); 
      container.innerHTML = `
        <select class="form-select" id="editFieldInput" name="editFieldInput">
          ${typeOptions.map(([key, [label, icon]]) =>
            `<option value="${key}" ${String(key) === value ? "selected" : ""}>
                <i class="bi ${icon}"></i> ${label}
              </option>`
          ).join("")}
        </select>`;
    } else if (field === "products") {
      // Special data source for "products"
      const productOptions = ["Widget", "Gadget", "Thingamajig"]; // replace with your source
      container.innerHTML = `
        <select multiple class="form-select" id="editFieldInput" name="editFieldInput">
          ${productOptions.map(opt => `<option value="${opt}" ${value.split("|").includes(opt) ? "selected" : ""}>${opt}</option>`).join("")}
        </select>`;
    } else if (["min", "max", "length"].includes(field)) {
      container.innerHTML = `<input type="number" class="form-control" id="editFieldInput" name="editFieldInput" value="${value}">`;
    } else {
      // For other fields, you might want to do nothing or show a message
      container.innerHTML = `<p class="text-muted">Editing not supported for field: ${field}</p>`;
    }
  });

  // used for updating all rows after valuelist edits
  // HTMX afterSwap: synchronize valuelist back into modal buttons
  document.body.addEventListener("htmx:afterSwap", function(evt) {
    if (evt.target.id === "valuelist-editor") {
      // Grab the fresh list from the editor markup
      const options = Array.from(evt.target.querySelectorAll("li.list-group-item"))
                          .map(li => li.firstChild.textContent.trim())
                          .filter(Boolean)
                          .join("|");

      // Update all modal buttons that depend on valuelist
      document.querySelectorAll("button.edit-btn[data-field='value'], button.edit-btn[data-field='defaultvalue'], button.edit-btn[data-field='defaultvalueivu']")
        .forEach(btn => {
          btn.setAttribute("data-options", options);
        });
    }
  });

  document.body.addEventListener("htmx:afterRequest", function(evt) {
    if (evt.detail.path && evt.detail.path.includes("set-mandator")) {
      // Trigger refresh for dependent blocks
      console.log('set-mandator triggered')
      htmx.trigger("#parameter-block", "refreshBlock");
      htmx.trigger("#child-table", "refreshBlock");
    }
  });

  // Optional: verify right before submit
  // form.addEventListener('submit', (e) => {
  //   console.debug('Submitting to:', form.getAttribute('hx-post'));
  // });

  // Reset modal body when closed
  editModalEl.addEventListener('hidden.bs.modal', () => {
    document.getElementById('editFieldContainer').innerHTML = "";
  });
});

// Main table on page load
document.addEventListener("DOMContentLoaded", () => {
  const darkToggle = document.querySelector(".dark-mode-toggle");
  const header = document.getElementById("mandator-header");
  const panel = document.getElementById("mandator-panel");
  const mandatorBtn = document.querySelectorAll(".mandator-btn");
  // Search modal 
  const table = document.querySelector(".search-table");
  const searchModalEl = document.getElementById("searchModal");
  const searchInput = document.getElementById("searchInput");
  const actionPanel = document.getElementById("searchActionPanel");
  const results = document.getElementById("searchModalResults");
  // Search results loading spinner
  const loading = document.getElementById("searchLoading");
  // shimmer elements
  const shimmer = document.getElementById("searchShimmer");

  // Dark mode toggle
  darkToggle.addEventListener("click", e => {
    e.preventDefault();

    const theme = document.documentElement.getAttribute("data-bs-theme");
    const newTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-bs-theme", newTheme);
  });

  // mandator buttons 
  header.addEventListener("click", () => {
      panel.classList.toggle("open");
      header.classList.toggle("open");
  });

  // mandatorBtn.forEach(l => l.classList.remove("active"));
  // mandatorBtn[0].classList.add("active");

  // Singleton active state
  mandatorBtn.forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      mandatorBtn.forEach(l => l.classList.remove("active"));
      link.classList.add("active");
      // Optional: trigger HTMX/Django action here
    });
  });  

  // attach sort and resize buttons to search table 
  if (table) {
    attachColumnResizing(table);
  }

  // search bar functions
  // ripple effect (visuals) on click
  document.addEventListener("click", function (e) {
    const target = e.target.closest(".ripple-container");
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const ripple = document.createElement("span");

    ripple.classList.add("ripple");

    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + "px";

    ripple.style.left = e.clientX - rect.left - size / 2 + "px";
    ripple.style.top = e.clientY - rect.top - size / 2 + "px";

    target.appendChild(ripple);

    setTimeout(() => ripple.remove(), 400);
  });

  // open search modal
  document.getElementById("openSearchModal").addEventListener("click", () => {
    const modal = new bootstrap.Modal(document.getElementById("searchModal"));
    modal.show();
  });

  // set focus to search field
  searchModalEl.addEventListener("shown.bs.modal", () => {
    searchInput.focus();
    searchInput.select();   // optional: highlight previous text
  });

  // add filter button etc under search field after input
  searchInput.addEventListener("input", () => {
    if (searchInput.value.trim() === "") {
      actionPanel.classList.add("d-none");
      loadRecentSearches();
    } else {
      actionPanel.classList.remove("d-none");
    }
  });

  // copy search input into dummy 
  searchModalEl.addEventListener("hidden.bs.modal", () => {
    const text = searchInput.value.trim();
    const dummy = document.getElementById("dummySearchText");

    if (text) {
      dummy.innerHTML = ` Search: ${text}`;
    } else {
      dummy.textContent = " Search";
    }
  });

  // keyboard navigation in search modal 
  document.addEventListener("keydown", (e) => {
    const modal = document.getElementById("searchModal");
    if (!modal.classList.contains("show")) return;

    const rows = document.querySelectorAll(".search-modal tbody tr");
    if (rows.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, rows.length - 1);
      updateSelection();
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, 0);
      updateSelection();
    }

    if (e.key === "Enter") {
      // If user is typing in the search input → do NOT open row
      if (document.activeElement === searchInput) {
        // After HTMX loads results, focus will move automatically
        return;
      }

      // Otherwise open selected row
      const rows = document.querySelectorAll(".search-modal tbody tr");
      if (rows.length > 0) {
        const link = rows[selectedIndex].querySelector("a");
        if (link) link.click();
        closeSearchModal();
      }
    }
  });

  // clicking on a search result 
  document.getElementById("searchModal").addEventListener("click", (e) => {
    const row = e.target.closest("tr[data-href]");
    if (row) {
      closeSearchModal();
    }
  });

  // reset selection when modal is re-opened
  document.getElementById("searchModal").addEventListener("shown.bs.modal", () => {
    selectedIndex = 0;
    updateSelection();
  });


  // shimmer loading effect and spinner (show)
  document.body.addEventListener("htmx:beforeRequest", (event) => {
    // for search modal 
    if (event.detail.elt.id === "searchInput") {
      loading.classList.remove("d-none");
      loading.classList.add("show");
      // shimmer 
      shimmer.classList.remove("d-none");
      results.classList.add("d-none");
    }
  });

  // shimmer loading effect and spinner (hide) 
  document.body.addEventListener("htmx:afterSwap", (event) => {
    // for search modal
    if (event.detail.target.id === "searchModalResults") {
      // remove search spinner
      loading.classList.remove("show");
      setTimeout(() => loading.classList.add("d-none"), 200);

      // remove shimmer
      shimmer.classList.add("d-none");
      results.classList.remove("d-none");

      // Update match count
      const meta = document.getElementById("searchResultsMeta");
      if (meta) {
        const count = meta.dataset.count;
        const counter = document.getElementById("searchMatchCount");
        counter.textContent = `${count} match${count === "1" ? "" : "es"}`;
      }      
      // Reset keyboard selection
      selectedIndex = 0;
      updateSelection();
      // NEW: focus first selected row
      const firstRow = document.querySelector(".search-modal tbody tr.selected");
      if (firstRow) {
        firstRow.setAttribute("tabindex", "-1");
      // Keep keyboard focus inside modal, not on the row
      // needs tabindex="-1" in searchModal div
      const modal = document.getElementById("searchModal");
      modal.focus();
      }
    }  
  });

  // sidenav click callback 
  document.addEventListener("click", (e) => {
    const rootItem = e.target.closest(".sidenav-item-root");
    if (!rootItem) return;

    // console.log(rootItem.dataset.nodeId);
    const nodeId = rootItem.dataset.nodeId;
    const targetChildren = document.querySelector(`#children-${nodeId}`);
    console.log(targetChildren);
    if (targetChildren.classList.contains("open")) {
      console.log("children are open");
    }
    // Collapse all other open groups
    document.querySelectorAll(".sidenav-children.open").forEach(el => {
      if (el !== targetChildren) el.classList.remove("open");
    });

    // Toggle this one
    targetChildren.classList.toggle("open");
    // console.log(targetChildren)
  });


  document.body.addEventListener("htmx:afterSwap", evt => {
    if (evt.detail.target.id === "main-content") {
      const table = evt.detail.target.querySelector(".node-table");
      if (table) {
        attachColumnResizing(table);
      }
    }
  });

  // Modal table after HTMX loads results
  document.body.addEventListener("htmx:afterSwap", evt => {
    if (evt.detail.target.id === "searchModalResults") {
      const table = evt.detail.target.querySelector(".search-table");
      if (table) {
        attachColumnResizing(table);
      }
    }
  });

  // keyboard shortcuts for search modal
  const openSearchModal = () => {
    const modal = new bootstrap.Modal(document.getElementById("searchModal"));
    modal.show();

    // Focus the input when modal opens
    setTimeout(() => {
      const input = document.getElementById("searchInput");
      input.focus();
      input.select();
    }, 150);
  };

// deprecated: closing modal after click or enter key on search result
  // document.body.addEventListener("htmx:afterSwap", (e) => {
  //   // Only close the modal when #main-content was updated
  //   if (e.detail.target.id === "main-content") {
  //     const modalEl = document.querySelector("#searchModal");
  //     if (modalEl) {
  //       const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  //       modal.hide();
  //     }
  //   }
  // }); 

  document.addEventListener("keydown", (e) => {
  // F3 always focuses search input
  if (e.key === "F3") {
    e.preventDefault();
    const modalEl = document.getElementById("searchModal");

    // If modal is already open → just focus input
    if (modalEl.classList.contains("show")) {
      const input = document.getElementById("searchInput");
      input.focus();
      input.select();
      return;
    }

    // Otherwise open modal
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }


    // Ctrl+K or Cmd+K
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearchModal();
    }

    // Slash (but ignore when typing in input fields)
    if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(e.target.tagName)) {
      e.preventDefault();
      openSearchModal();
    }

    // Optional: override Ctrl+F
    // if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
    //   e.preventDefault();
    //   openSearchModal();
    // }
  });

  // clickable search result rows **** remove if shit breaks ****
  // document.addEventListener("click", (e) => {
  //   const row = e.target.closest("tr[data-href]");
  //   if (row) {
  //     window.location.href = row.dataset.href;
  //   }
  // });


// sidenav arrow key logic ==========================================================
  document.addEventListener("keydown", (e) => {
    const items = Array.from(document.querySelectorAll(".sidenav-item"));
    const active = document.querySelector(".sidenav-item.active");
    const index = items.indexOf(active);

    if (index === -1) return;

    // Move up
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = items[index - 1];
      if (prev) {
        prev.focus();
        active.classList.remove("active");
        prev.classList.add("active")
      }
    }

    // Move down
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = items[index + 1];
      if (next) {
        next.focus();
        active.classList.remove("active");
        next.classList.add("active")
      }
    }

    // Expand (right arrow)
    if (e.key === "ArrowRight") {
      const children = document.querySelector(`#children-${active.dataset.nodeId}`);
      if (children && !children.classList.contains("open")) {
        children.classList.add("open");
        const arrow = active.querySelector(".arrow-icon");
        if (arrow) arrow.classList.add("open");
      }
      active.click();
    }

    // Collapse (left arrow)
    if (e.key === "ArrowLeft") {
      const children = document.querySelector(`#children-${active.dataset.nodeId}`);
      console.log(children)
      if (children && children.classList.contains("open")) {
        children.classList.remove("open");
        const arrow = active.querySelector(".arrow-icon");
        if (arrow) arrow.classList.remove("open");
        const prev = items[index - 1];
        if (prev) {
          prev.focus();
          active.classList.remove("active");
          prev.classList.add("active")
        }
      } else if (children == null) {
        e.preventDefault();
        const prev = items[index - 1];
        if (prev) {
          prev.focus();
          active.classList.remove("active");
          prev.classList.add("active")
        }        
      }
    }

    // Activate (Enter)
    if (e.key === "Enter") {
      active.click();
    }

    if (e.key === " ") {
      e.preventDefault();
      active.click();
    }
  });
});

/* =====================================
   THRESHOLD-BASED ALERT MANAGEMENT SYSTEM
   APP.JS
===================================== */

// =====================================
// 1. LOAD DATA FROM LOCAL STORAGE
// =====================================

let minThreshold =
    Number(localStorage.getItem("minThreshold")) || 20;

let maxThreshold =
    Number(localStorage.getItem("maxThreshold")) || 80;

let values =
    JSON.parse(localStorage.getItem("values")) || [];

let alerts =
    JSON.parse(localStorage.getItem("alerts")) || [];


// =====================================
// 2. SAVE DATA
// =====================================

function saveData() {

    localStorage.setItem("minThreshold", minThreshold);

    localStorage.setItem("maxThreshold", maxThreshold);

    localStorage.setItem("values", JSON.stringify(values));

    localStorage.setItem("alerts", JSON.stringify(alerts));

}


// =====================================
// 3. CHANGE USER ROLE
// =====================================

function changeRole() {

    const role = document.getElementById("role").value;

    const adminSection =
        document.getElementById("adminSection");

    const operatorSection =
        document.getElementById("operatorSection");

    const adminOverview =
        document.getElementById("adminOverview");

    if (role === "ADMIN") {

        adminSection.classList.remove("hidden");

        operatorSection.classList.add("hidden");

        adminOverview.classList.remove("hidden");

        document.getElementById("dashboardTitle")
            .innerText = "Admin Dashboard";

    } else {

        adminSection.classList.add("hidden");

        operatorSection.classList.remove("hidden");

        adminOverview.classList.add("hidden");

        document.getElementById("dashboardTitle")
            .innerText = "Operator Dashboard";

    }

    renderData();

}


// =====================================
// 4. SAVE THRESHOLD RULES
// =====================================

function saveThreshold() {

    const minInput =
        document.getElementById("minValue");

    const maxInput =
        document.getElementById("maxValue");

    const min = Number(minInput.value);

    const max = Number(maxInput.value);

    if (
        minInput.value.trim() === "" ||
        maxInput.value.trim() === ""
    ) {

        alert("Please enter both thresholds.");

        return;

    }

    if (
        !Number.isFinite(min) ||
        !Number.isFinite(max) ||
        min >= max
    ) {

        alert(
            "Minimum threshold must be less than maximum threshold."
        );

        return;

    }

    minThreshold = min;

    maxThreshold = max;

    saveData();

    document.getElementById("thresholdMessage")
        .innerText = "Threshold rules saved successfully!";

    document.getElementById("thresholdMessage")
        .style.color = "green";

    renderData();

}


// =====================================
// 5. SUBMIT MONITORED VALUE
// =====================================

function submitValue() {

    const operatorName =
        document.getElementById("operatorName")
            .value.trim();

    const input =
        document.getElementById("monitoredValue");

    const value = Number(input.value);

    // VALIDATION

    if (operatorName === "") {

        alert("Please enter operator name.");

        return;

    }

    if (
        input.value.trim() === "" ||
        !Number.isFinite(value)
    ) {

        alert("Please enter a valid numeric value.");

        return;

    }

    // CREATE VALUE RECORD

    const record = {

        id: Date.now(),

        operator: operatorName,

        value: value,

        date: new Date().toLocaleString(),

        status: "NORMAL"

    };


    // =====================================
    // 6. AUTOMATIC THRESHOLD CHECKING
    // =====================================

    if (value > maxThreshold) {

        record.status = "HIGH";

        // AUTOMATIC HIGH ALERT

        alerts.push({

            id: Date.now(),

            operator: operatorName,

            value: value,

            type: "HIGH ALERT",

            message:
                "Value exceeded maximum threshold.",

            date: record.date

        });

    }

    else if (value < minThreshold) {

        record.status = "LOW";

        // AUTOMATIC LOW ALERT

        alerts.push({

            id: Date.now(),

            operator: operatorName,

            value: value,

            type: "LOW ALERT",

            message:
                "Value fell below minimum threshold.",

            date: record.date

        });

    }


    // =====================================
    // 7. STORE SUBMITTED VALUE
    // =====================================

    values.push(record);

    saveData();


    // =====================================
    // 8. DISPLAY SUBMISSION RESULT
    // =====================================

    const result =
        document.getElementById("resultMessage");

    if (record.status === "HIGH") {

        result.innerText =
            "HIGH ALERT! Value exceeded the maximum threshold.";

        result.style.color = "red";

    }

    else if (record.status === "LOW") {

        result.innerText =
            "LOW ALERT! Value is below the minimum threshold.";

        result.style.color = "#d97706";

    }

    else {

        result.innerText =
            "Value submitted successfully. Status: NORMAL";

        result.style.color = "green";

    }

    input.value = "";

    renderData();

}


// =====================================
// 9. DISPLAY ALL DASHBOARD DATA
// =====================================

function renderData() {

    // UPDATE DASHBOARD COUNTS

    document.getElementById("totalValues")
        .innerText = values.length;

    document.getElementById("totalAlerts")
        .innerText = alerts.length;

    document.getElementById("minDisplay")
        .innerText = minThreshold;

    document.getElementById("maxDisplay")
        .innerText = maxThreshold;


    // UPDATE THRESHOLD INPUTS

    document.getElementById("minValue")
        .value = minThreshold;

    document.getElementById("maxValue")
        .value = maxThreshold;


    // =====================================
    // 10. DISPLAY VALUE HISTORY
    // =====================================

    const valueTable =
        document.getElementById("valueTable");

    valueTable.innerHTML = "";

    if (values.length === 0) {

        valueTable.innerHTML = `
            <tr>
                <td colspan="5" class="empty">
                    No submitted values found.
                </td>
            </tr>
        `;

    }

    values.slice().reverse().forEach((item, index) => {

        let statusClass = "normal";

        if (item.status === "HIGH") {

            statusClass = "high";

        }

        if (item.status === "LOW") {

            statusClass = "low";

        }

        valueTable.innerHTML += `

            <tr>

                <td>${values.length - index}</td>

                <td>${escapeHTML(item.operator)}</td>

                <td>${item.value}</td>

                <td>
                    <span class="status ${statusClass}">
                        ${item.status}
                    </span>
                </td>

                <td>${escapeHTML(item.date)}</td>

            </tr>

        `;

    });


    // =====================================
    // 11. DISPLAY GENERATED ALERTS
    // =====================================

    const alertList =
        document.getElementById("alertList");

    alertList.innerHTML = "";

    if (alerts.length === 0) {

        alertList.innerHTML = `
            <p class="empty">
                No alerts generated yet.
            </p>
        `;

    }

    alerts.slice().reverse().forEach(alert => {

        alertList.innerHTML += `

            <div class="alert-message">

                <strong>${alert.type}</strong>

                <p>${alert.message}</p>

                <p>
                    Operator: ${escapeHTML(alert.operator)}
                </p>

                <p>
                    Submitted Value: ${alert.value}
                </p>

                <small>
                    ${escapeHTML(alert.date)}
                </small>

            </div>

        `;

    });


    // =====================================
    // 12. ADMIN ALERT OVERVIEW
    // =====================================

    const adminTable =
        document.getElementById("adminAlertTable");

    adminTable.innerHTML = "";

    if (alerts.length === 0) {

        adminTable.innerHTML = `
            <tr>
                <td colspan="5" class="empty">
                    No alerts available.
                </td>
            </tr>
        `;

    }

    alerts.slice().reverse().forEach((alert, index) => {

        adminTable.innerHTML += `

            <tr>

                <td>${alerts.length - index}</td>

                <td>${escapeHTML(alert.operator)}</td>

                <td>${alert.value}</td>

                <td>

                    <span class="status ${
                        alert.type === "HIGH ALERT"
                        ? "high"
                        : "low"
                    }">

                        ${alert.type}

                    </span>

                </td>

                <td>${escapeHTML(alert.date)}</td>

            </tr>

        `;

    });

}


// =====================================
// 13. HTML ESCAPING
// =====================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(char) {

        const entities = {

            "&": "&amp;",

            "<": "&lt;",

            ">": "&gt;",

            '"': "&quot;",

            "'": "&#39;"

        };

        return entities[char];

    });

}


// =====================================
// 14. CLEAR DEMO DATA
// =====================================

function clearData() {

    if (
        confirm("Are you sure you want to clear all demo data?")
    ) {

        values = [];

        alerts = [];

        saveData();

        renderData();

    }

}


// =====================================
// 15. INITIALIZE APPLICATION
// =====================================

renderData();

changeRole();


frappe.pages['timesheet-calendar'].on_page_load = function(wrapper) {
	var page = frappe.ui.make_app_page({
		parent: wrapper,
		title: 'Timesheet Calendar Page',
		single_column: true
	});
}

frappe.pages['timesheet-calendar'].on_page_load = function(wrapper) {
    new TimesheetCalendar(wrapper);
};

class TimesheetCalendar {
    constructor(wrapper) {
        this.page = frappe.ui.make_app_page({
            parent: wrapper,
            title: 'Timesheet Calendar',
            single_column: true
        });

        // ✅ Full screen wrapper
        $(this.page.body).html(`
            <div class="timesheet-calendar" 
                 style="width: 100%; height: calc(100vh - 100px); display: flex; flex-direction: column; background: #fff;">
              
              <div class="calendar-header flex justify-between items-center p-4 border-b" style="flex: 0 0 auto;">
                <h2 class="text-xl font-bold">Month View</h2>
                <div class="flex items-center gap-2">
                  <button class="btn btn-default prev-month">←</button>
                  <span class="current-month font-bold"></span>
                  <button class="btn btn-default next-month">→</button>
                </div>
              </div>
              
              <!-- Calendar grid takes the remaining space -->
              <div id="calendar-grid" 
                   class="calendar-grid flex-1 overflow-auto p-2" 
                   style="flex: 1 1 auto;"></div>
            </div>
        `);

        this.currentMonth = moment("2024-08-01"); // using moment.js
        this.make();
    }

    make() {
        this.renderCalendar();
    }

    renderCalendar() {
        let month = this.currentMonth.format("MMMM YYYY");
        $(".current-month").text(month);

        let start = this.currentMonth.clone().startOf("month");
        let end = this.currentMonth.clone().endOf("month");

        let days = [];
        for (let d = start.clone(); d.isSameOrBefore(end); d.add(1, "days")) {
            days.push(d.clone());
        }

        let $grid = $("#calendar-grid");
        $grid.empty();

        // ✅ Scrollable container for wide months
        let html = `
            <div style="overflow-x: auto; height: 100%;">
              <table class="min-w-max border-collapse w-full">
                <thead>
                  <tr>
                    <th class="border p-2 bg-gray-100 sticky left-0 z-10">Employee</th>`;
        
        days.forEach(day => {
            html += `<th class="border p-2 bg-gray-100">${day.format("ddd DD")}</th>`;
        });

        html += `</tr></thead><tbody>`;

        // Employee rows
        this.employees.forEach(emp => {
            html += `<tr>
                <td class="border p-2 font-semibold sticky left-0 bg-white z-10">
                  ${emp.name}<br>
                  <span class="text-sm text-gray-500">${emp.role}</span>
                </td>`;

            days.forEach(day => {
                let dateStr = day.format("YYYY-MM-DD");
                let shift = emp.shifts[dateStr];

                if (shift) {
                    html += `<td class="border p-2 text-center bg-${shift.color}-100">
                                <div class="font-medium">${shift.label}</div>
                                <div class="text-xs">${shift.time}</div>
                             </td>`;
                } else {
                    html += `<td class="border p-2 text-gray-400 text-center">WO</td>`;
                }
            });

            html += `</tr>`;
        });

        html += `</tbody></table></div>`;

        $grid.html(html);

        this.bindEvents();
    }

    bindEvents() {
        $(".prev-month").off("click").on("click", () => {
            this.currentMonth.subtract(1, "month");
            this.renderCalendar();
        });
        $(".next-month").off("click").on("click", () => {
            this.currentMonth.add(1, "month");
            this.renderCalendar();
        });
    }
}

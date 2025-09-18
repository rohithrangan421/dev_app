/*frappe.pages['shift_calendar'].on_page_load = function(wrapper) {
	var page = frappe.ui.make_app_page({
		parent: wrapper,
		title: 'shift calender',
		single_column: true
	});
}*/

frappe.pages['shift-calendar'].on_page_load = function(wrapper) {
    new ShiftCalendar(wrapper);
};

class ShiftCalendar {
    constructor(wrapper) {
        this.page = frappe.ui.make_app_page({
            parent: wrapper,
            title: 'Month View',
            single_column: true
        });

        this.make();
    }

    make() {
        let me = this;

        // Create filter fields
        this.filters = {
            company: this.page.add_field({
                label: 'Company',
                fieldname: 'company',
                fieldtype: 'Link',
                options: 'Company',
                change: () => this.refresh()
            }),
            department: this.page.add_field({
                label: 'Department',
                fieldname: 'department',
                fieldtype: 'Link',
                options: 'Department',
                change: () => this.refresh()
            }),
            branch: this.page.add_field({
                label: 'Branch',
                fieldname: 'branch',
                fieldtype: 'Link',
                options: 'Branch',
                change: () => this.refresh()
            }),
            designation: this.page.add_field({
                label: 'Designation',
                fieldname: 'designation',
                fieldtype: 'Link',
                options: 'Designation',
                change: () => this.refresh()
            }),
        };

        this.body = $(`<div class="shift-calendar"></div>`).appendTo(this.page.main);

        // Load initial data
        this.refresh();
    }

    refresh() {
        let me = this;

        let today = frappe.datetime.get_today();
        let start_date = frappe.datetime.month_start(today);
        let end_date = frappe.datetime.month_end(today);

        frappe.call({
            method: "my_app.my_app.api.shift_calendar.get_shift_calendar",
            args: {
                start_date: start_date,
                end_date: end_date,
                company: this.filters.company.get_value(),
                department: this.filters.department.get_value(),
                branch: this.filters.branch.get_value(),
                designation: this.filters.designation.get_value()
            },
            callback: function(r) {
                if (r.message) {
                    me.render(r.message);
                }
            }
        });
    }

    render(data) {
        let me = this;
        this.body.empty();

        let start_date = frappe.datetime.month_start(frappe.datetime.get_today());
        let end_date = frappe.datetime.month_end(frappe.datetime.get_today());
        let days = frappe.datetime.get_diff(end_date, start_date) + 1;

        // Build table
        let table = $(`<table class="table table-bordered calendar-table">
            <thead><tr><th>Employee</th></tr></thead>
            <tbody></tbody>
        </table>`).appendTo(this.body);

        // Header dates
        for (let d = 0; d < days; d++) {
            let day = frappe.datetime.add_days(start_date, d);
            table.find("thead tr").append(`<th>${frappe.datetime.str_to_user(day).slice(0,6)}</th>`);
        }

        // Rows per employee
        data.employees.forEach(emp => {
            let row = $(`<tr>
                <td>
                    ${emp.image ? `<img src="${emp.image}" style="width:30px;height:30px;border-radius:50%;">` : ""}
                    ${emp.employee_name} <br><small>${emp.designation || ""}</small>
                </td>
            </tr>`).appendTo(table.find("tbody"));

            for (let d = 0; d < days; d++) {
                let day = frappe.datetime.add_days(start_date, d);
                let cell = $(`<td></td>`).appendTo(row);

                // Add shifts
                data.shifts.forEach(shift => {
                    let shift_day = frappe.datetime.str_to_obj(shift.start_datetime).toISOString().split("T")[0];
                    if (shift.employee === emp.name && shift_day === day) {
                        $(cell).append(`<div class="badge bg-info text-dark p-1">
                            ${shift.shift_type}<br>
                            ${frappe.datetime.str_to_user(shift.start_datetime).split(" ")[1]} - ${frappe.datetime.str_to_user(shift.end_datetime).split(" ")[1]}
                        </div>`);
                    }
                });
            }
        });
    }
}

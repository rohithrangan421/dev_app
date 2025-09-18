import frappe
from frappe.utils import getdate

@frappe.whitelist()
def get_timesheet_data(filters=None):
    filters = frappe.parse_json(filters) if filters else {}

    start_date = getdate(filters.get("start_date"))
    end_date = getdate(filters.get("end_date"))

    # Build conditions
    conditions = []
    if filters.get("company"):
        conditions.append(f"t.company = '{filters['company']}'")
    if filters.get("department"):
        conditions.append(f"e.department = '{filters['department']}'")
    if filters.get("branch"):
        conditions.append(f"e.branch = '{filters['branch']}'")
    if filters.get("designation"):
        conditions.append(f"e.designation = '{filters['designation']}'")
    if filters.get("employee"):
        conditions.append(f"t.employee = '{filters['employee']}'")

    condition_str = " AND ".join(conditions)
    if condition_str:
        condition_str = " AND " + condition_str

    # Fetch timesheet entries
    timesheets = frappe.db.sql(f"""
        SELECT 
            t.employee,
            e.employee_name,
            ts.from_time,
            ts.to_time,
            ts.hours AS total_hours,
            COALESCE(ts.shift_type, 'Other') AS shift_type
        FROM `tabTimesheet` t
        JOIN `tabEmployee` e ON e.name = t.employee
        JOIN `tabTimesheet Detail` ts ON ts.parent = t.name
        WHERE DATE(ts.from_time) >= '{start_date}' 
          AND DATE(ts.to_time) <= '{end_date}'
          {condition_str}
        ORDER BY e.employee_name, ts.from_time
    """, as_dict=True)

    # Transform to { employee_name, entries: {date: [shifts...] } }
    result = {}
    for row in timesheets:
        emp = result.setdefault(row.employee, {
            "employee_name": row.employee_name,
            "entries": {}
        })
        day = str(row.from_time.date())
        emp["entries"].setde

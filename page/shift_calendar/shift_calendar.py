import frappe
from frappe.utils import getdate, add_days

@frappe.whitelist()
def get_shift_calendar(start_date, end_date, company=None, department=None, branch=None, designation=None):
    """
    Fetch employee shift assignments between given dates
    """
    conditions = []
    values = {"start_date": start_date, "end_date": end_date}

    if company:
        conditions.append("e.company = %(company)s")
        values["company"] = company
    if department:
        conditions.append("e.department = %(department)s")
        values["department"] = department
    if branch:
        conditions.append("e.branch = %(branch)s")
        values["branch"] = branch
    if designation:
        conditions.append("e.designation = %(designation)s")
        values["designation"] = designation

    where_clause = " AND ".join(conditions) if conditions else "1=1"

    # Fetch employees
    employees = frappe.db.sql("""
        SELECT e.name, e.employee_name, e.designation, e.image
        FROM `tabEmployee` e
        WHERE {where_clause}
        ORDER BY e.employee_name
    """.format(where_clause=where_clause), values, as_dict=True)

    if not employees:
        return {"employees": [], "shifts": []}

    employee_ids = [emp["name"] for emp in employees]

    # Fetch shifts assigned to employees
    shifts = frappe.db.sql("""
        SELECT s.employee, s.start_datetime, s.end_datetime, s.shift_type
        FROM `tabShift Assignment` s
        WHERE s.employee IN %(employee_ids)s
        AND s.start_datetime BETWEEN %(start_date)s AND %(end_date)s
        ORDER BY s.start_datetime
    """, {"employee_ids": employee_ids, **values}, as_dict=True)

    return {"employees": employees, "shifts": shifts}

import frappe
from datetime import datetime

@frappe.whitelist()
def get_month_data(start: str, end: str):
    """
    Returns:
      {
        "employees": [
          {"name":"EMP-0001","employee_name":"Akash Tom","designation":"Administrative Officer","image":"/files/akash.jpg"},
          ...
        ],
        "shifts": [
          {"employee":"EMP-0001","date":"2025-08-01","label":"Work","time":"09:00 - 18:00","color":"blue"},
          ...
        ]
      }
    """
    # Employees (limit for performance; tweak as needed)
    employees = frappe.get_all(
        "Employee",
        fields=["name", "employee_name", "designation", "image"],
        filters={"status": "Active"},
        limit_page_length=200,
    )

    # Pull timesheet details within the month
    details = frappe.db.sql(
        """
        SELECT ts.employee,
               DATE(tsd.from_time)            AS dt,
               DATE_FORMAT(tsd.from_time, '%%H:%%i') AS ft,
               DATE_FORMAT(tsd.to_time,   '%%H:%%i') AS tt
        FROM `tabTimesheet` ts
        JOIN `tabTimesheet Detail` tsd ON ts.name = tsd.parent
        WHERE tsd.from_time >= %s
          AND tsd.from_time < DATE_ADD(%s, INTERVAL 1 DAY)
        ORDER BY ts.employee, tsd.from_time
        """,
        (start, end),
        as_dict=True,
    )

    shifts = []
    for d in details:
        shifts.append(
            {
                "employee": d.employee,             # Employee ID (links row to employee)
                "date": d.dt.isoformat() if hasattr(d.dt, "isoformat") else str(d.dt),
                "label": "Work",                    # You can derive labels from activity_type/project if you want
                "time": f"{d.ft} - {d.tt}",
                "color": "blue",                    # Simple single color for now
            }
        )

    # Demo fallback if you have no Timesheet data yet
    if not shifts and employees:
        first_emp = employees[0]["name"]
        shifts = [
            {"employee": first_emp, "date": start, "label": "General", "time": "09:00 - 18:00", "color": "blue"},
            {"employee": first_emp, "date": end,   "label": "Evening", "time": "15:00 - 23:00", "color": "green"},
        ]

    return {"employees": employees, "shifts": shifts}

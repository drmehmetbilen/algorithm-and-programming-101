def overdue_days(days_kept, allowed=14):
    return max(0, days_kept - allowed)

print(overdue_days(9))
print(overdue_days(18))
print(overdue_days(18, allowed=21))

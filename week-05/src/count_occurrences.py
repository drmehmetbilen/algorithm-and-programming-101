def count_occurrences(values, target):
    count = 0
    for value in values:
        if value == target:
            count += 1
    return count

print(count_occurrences(["P1", "P1", "P2"], "P1"))
print(count_occurrences([], "P1"))

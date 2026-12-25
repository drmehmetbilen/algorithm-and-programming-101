def count_occurrences(values, target, i):
    if i == len(values):
        return 0
    rest = count_occurrences(values, target, i + 1)
    if values[i] == target:
        return 1 + rest
    return rest


print(count_occurrences([7, 4, 7, 2], 7, 0))
print(count_occurrences([7, 4, 7, 2], 5, 0))

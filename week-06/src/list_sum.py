def list_sum(values, i):
    if i == len(values):
        return 0
    return values[i] + list_sum(values, i + 1)


print(list_sum([4, 7, 2], 0))
print(list_sum([4, 7, 2], 1))
print(list_sum([], 0))

def first(values):
    return values[0]


def count_visits(n):
    visits = 0
    for i in range(n):
        visits += 1
    return visits


def count_halvings(n):
    steps = 0
    while n > 1:
        n = n // 2
        steps += 1
    return steps


def count_pairs(n):
    pairs = 0
    for i in range(n):
        for j in range(n):
            pairs += 1
    return pairs


print(first([5, 8, 2]))
print("n visits halvings pairs")
for n in [4, 8, 16, 32]:
    print(n, count_visits(n), count_halvings(n), count_pairs(n))

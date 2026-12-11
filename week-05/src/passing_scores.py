def count_passing(scores, pass_mark):
    count = 0
    for score in scores:
        if score >= pass_mark:
            count += 1
    return count

group_a = count_passing([45, 60, 85], 60)
group_b = count_passing([70, 80, 90], 85)
print(group_a + group_b)

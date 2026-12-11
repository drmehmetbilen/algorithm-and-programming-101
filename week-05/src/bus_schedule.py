def next_departure(departures, now):
    for minute in departures:
        if minute >= now:
            return minute
    return None

# Sorted minutes after midnight.
times = [480, 495, 510]
print(next_departure(times, 490))
print(next_departure(times, 520))

# Source of the offline coding question bank.
# build_bank.py runs every reference solution on every input to produce the
# expected outputs, checks each hand-written sample answer against it, and
# writes prepai backend data/codingQuestionBank.js.
import random

P = []

def add(**kw):
    P.append(kw)

def arr(rng, n, lo, hi):
    return [rng.randint(lo, hi) for _ in range(n)]

def line(xs):
    return " ".join(map(str, xs))

# ============================================================== ARRAYS
add(id="arr-second-largest", topic="Arrays", difficulty="Easy", category="Fundamentals",
    title="Second Largest Distinct Element",
    description="Given an array of integers, find the second largest distinct value. If every element is the same (so there is no second distinct value), print -1.",
    inputFormat="The first line contains n. The second line contains n space-separated integers.",
    outputFormat="Print the second largest distinct value, or -1.",
    constraints=["1 <= n <= 10^5", "-10^9 <= a[i] <= 10^9"],
    samples=[("6\n12 35 1 10 34 1\n", "34", "The distinct values are 1, 10, 12, 34 and 35. The largest is 35, so the second largest is 34."),
             ("3\n7 7 7\n", "-1", "All elements are 7, so there is no second distinct value.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, -50, 50))}\n" for n in (1, 2, 5, 40, 300)] + ["4\n-3 -3 -8 -8\n"],
    solution='''n = int(input())
a = list(map(int, input().split()))
first = second = None
for x in a:
    if first is None or x > first:
        if first is not None:
            second = first
        first = x
    elif x != first and (second is None or x > second):
        second = x
print(second if second is not None else -1)
''',
    approach="Track the largest and second largest distinct values in one pass. When a new maximum appears, the old maximum becomes the second largest. Values equal to the maximum are skipped so duplicates don't count. O(n) time, O(1) space.")

add(id="arr-rotate-right", topic="Arrays", difficulty="Easy", category="Placement interview",
    title="Rotate Array to the Right",
    description="Rotate an array to the right by k steps. Each step moves the last element to the front. k can be larger than n.",
    inputFormat="The first line contains n and k. The second line contains n space-separated integers.",
    outputFormat="Print the rotated array on one line, values separated by spaces.",
    constraints=["1 <= n <= 10^5", "0 <= k <= 10^9", "-10^9 <= a[i] <= 10^9"],
    samples=[("5 2\n1 2 3 4 5\n", "4 5 1 2 3", "Rotating once gives 5 1 2 3 4; rotating again gives 4 5 1 2 3."),
             ("3 7\n10 20 30\n", "30 10 20", "Rotating 3 times returns the original array, so 7 rotations equal 7 mod 3 = 1 rotation.")],
    gen=lambda r: [f"{n} {k}\n{line(arr(r, n, -100, 100))}\n" for n, k in ((1, 5), (4, 0), (6, 6), (10, 13), (200, 1000000000))],
    solution='''n, k = map(int, input().split())
a = list(map(int, input().split()))
k %= n
print(*(a[n - k:] + a[:n - k]))
''',
    approach="Only k mod n rotations matter. The last k elements move to the front, so the answer is a[n-k:] followed by a[:n-k]. O(n) time.")

add(id="arr-kadane", topic="Arrays", difficulty="Medium", category="Placement interview",
    title="Maximum Subarray Sum",
    description="Find the largest possible sum of a contiguous, non-empty subarray.",
    inputFormat="The first line contains n. The second line contains n space-separated integers.",
    outputFormat="Print the maximum subarray sum.",
    constraints=["1 <= n <= 10^5", "-10^4 <= a[i] <= 10^4"],
    samples=[("9\n-2 1 -3 4 -1 2 1 -5 4\n", "6", "The subarray 4 -1 2 1 has the largest sum, 6."),
             ("3\n-5 -2 -9\n", "-2", "Every value is negative, so the best subarray is the single element -2.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, -30, 30))}\n" for n in (1, 2, 7, 60, 800)] + ["4\n-1 -1 -1 -1\n"],
    solution='''n = int(input())
a = list(map(int, input().split()))
best = cur = a[0]
for x in a[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)
print(best)
''',
    approach="Kadane's algorithm: keep the best sum of a subarray ending at the current index. Either extend the previous subarray or start fresh at the current element. The answer is the maximum seen. O(n) time.")

add(id="arr-rain-water", topic="Arrays", difficulty="Hard", category="Competitive programming",
    title="Trapping Rain Water",
    description="n bars of width 1 have the given heights. After it rains, water collects between bars. Compute the total units of water trapped.",
    inputFormat="The first line contains n. The second line contains n non-negative heights.",
    outputFormat="Print the total trapped water.",
    constraints=["1 <= n <= 2 * 10^5", "0 <= h[i] <= 10^5"],
    samples=[("12\n0 1 0 2 1 0 1 3 2 1 2 1\n", "6", "Water collects above the dips between taller bars: 1 + 1 + 2 + 1 + 1 = 6 units."),
             ("6\n4 2 0 3 2 5\n", "9", "The walls of height 4 and 5 hold water above the four inner bars: 2 + 4 + 1 + 2 = 9 units.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, 0, 9))}\n" for n in (1, 2, 3, 25, 400, 3000)],
    solution='''n = int(input())
h = list(map(int, input().split()))
left, right = 0, n - 1
left_max = right_max = water = 0
while left < right:
    if h[left] < h[right]:
        left_max = max(left_max, h[left])
        water += left_max - h[left]
        left += 1
    else:
        right_max = max(right_max, h[right])
        water += right_max - h[right]
        right -= 1
print(water)
''',
    approach="Water above a bar equals min(tallest bar to its left, tallest to its right) minus its height. Two pointers move inward from the side with the smaller wall, because that side's limit is already known. O(n) time, O(1) space.")

# ============================================================= STRINGS
add(id="str-palindrome", topic="Strings", difficulty="Easy", category="Fundamentals",
    title="Valid Palindrome",
    description="A sentence is a palindrome if it reads the same forwards and backwards after removing every character that isn't a letter or digit and ignoring case. Decide whether the given line is a palindrome.",
    inputFormat="One line of text.",
    outputFormat="Print YES if it is a palindrome, otherwise NO.",
    constraints=["1 <= length <= 10^5"],
    samples=[("A man, a plan, a canal: Panama\n", "YES", "Keeping only letters and digits in lowercase gives amanaplanacanalpanama, which reads the same both ways."),
             ("race a car\n", "NO", "The cleaned text raceacar is not the same backwards (racaecar).")],
    gen=lambda r: ["No 'x' in Nixon\n", "ab\n", "Was it a car or a cat I saw?\n", "12321\n", "0P\n", "Madam, in Eden, I'm Adam\n"],
    solution='''s = input()
t = [c.lower() for c in s if c.isalnum()]
print("YES" if t == t[::-1] else "NO")
''',
    approach="Filter the line to lowercase letters and digits, then compare it with its reverse. O(n) time.")

add(id="str-vowels", topic="Strings", difficulty="Easy", category="Placement interview",
    title="Count Vowels and Consonants",
    description="Count the vowels (a, e, i, o, u in either case) and the consonants (all other English letters) in a line of text. Digits, spaces and punctuation are ignored.",
    inputFormat="One line of text.",
    outputFormat="Print two integers: the number of vowels and the number of consonants.",
    constraints=["1 <= length <= 10^5"],
    samples=[("Hello World\n", "3 7", "Vowels: e, o, o (3). Consonants: H, l, l, W, r, l, d (7)."),
             ("PrepAI 2026!\n", "3 3", "Vowels: e, A, I (3). Consonants: P, r, p (3). The digits, the space and ! are ignored.")],
    gen=lambda r: ["aeiou\n", "rhythm\n", "123 !!!\n", "The quick brown fox jumps over the lazy dog\n", "AbCdEfGhIj\n"],
    solution='''s = input()
v = c = 0
for ch in s:
    if ch.isascii() and ch.isalpha():
        if ch.lower() in "aeiou":
            v += 1
        else:
            c += 1
print(v, c)
''',
    approach="Walk through the characters once. Letters are vowels if they are a, e, i, o or u (any case), otherwise consonants. Everything else is skipped. O(n) time.")

add(id="str-longest-unique", topic="Strings", difficulty="Medium", category="Placement interview",
    title="Longest Substring Without Repeating Characters",
    description="Find the length of the longest substring (contiguous) in which no character appears twice.",
    inputFormat="One line containing the string s (no spaces).",
    outputFormat="Print the length of the longest substring without repeating characters.",
    constraints=["1 <= |s| <= 10^5", "s contains printable characters without spaces"],
    samples=[("abcabcbb\n", "3", "The substring abc has length 3 and no repeated character; every longer window repeats a letter."),
             ("pwwkew\n", "3", "The answer is wke. Note that pwke is a subsequence, not a substring.")],
    gen=lambda r: ["bbbbb\n", "a\n", "dvdf\n", "abba\n", "".join(r.choice("abcdefg") for _ in range(300)) + "\n", "".join(r.choice("abcdefghijklmnopqrstuvwxyz0123456789") for _ in range(2000)) + "\n"],
    solution='''s = input().strip()
last = {}
start = best = 0
for i, ch in enumerate(s):
    if ch in last and last[ch] >= start:
        start = last[ch] + 1
    last[ch] = i
    best = max(best, i - start + 1)
print(best)
''',
    approach="Sliding window: remember the last index of every character. When the current character already appears inside the window, move the window's start just past that earlier position. O(n) time.")

add(id="str-longest-palindrome", topic="Strings", difficulty="Hard", category="Competitive programming",
    title="Longest Palindromic Substring Length",
    description="Find the length of the longest substring of s that is a palindrome.",
    inputFormat="One line containing the string s (lowercase letters).",
    outputFormat="Print the length of the longest palindromic substring.",
    constraints=["1 <= |s| <= 5000", "s contains only lowercase letters"],
    samples=[("babad\n", "3", "Both bab and aba are palindromes of length 3, and no longer one exists."),
             ("cbbd\n", "2", "The longest palindrome is bb.")],
    gen=lambda r: ["a\n", "abacdfgdcaba\n", "forgeeksskeegfor\n", "".join(r.choice("ab") for _ in range(400)) + "\n", "".join(r.choice("abc") for _ in range(1500)) + "\n"],
    solution='''s = input().strip()
n = len(s)
best = 1
for center in range(2 * n - 1):
    left = center // 2
    right = left + center % 2
    while left >= 0 and right < n and s[left] == s[right]:
        left -= 1
        right += 1
    best = max(best, right - left - 1)
print(best)
''',
    approach="Every palindrome has a center: a character (odd length) or the gap between two characters (even length). Expand outwards from each of the 2n-1 centers while both ends match. O(n^2) time, O(1) space.")

# =================================================== SEARCHING AND SORTING
add(id="sort-binary-search", topic="Searching and Sorting", difficulty="Easy", category="Fundamentals",
    title="Binary Search",
    description="Given a sorted array of distinct integers and q queries, print the 0-based index of each query value, or -1 if it isn't present.",
    inputFormat="Line 1: n. Line 2: n sorted distinct integers. Line 3: q. Line 4: q query values.",
    outputFormat="Print q answers separated by spaces.",
    constraints=["1 <= n, q <= 10^5", "-10^9 <= values <= 10^9"],
    samples=[("6\n-4 1 3 8 10 15\n3\n8 2 -4\n", "3 -1 0", "8 is at index 3, 2 is not in the array, and -4 is at index 0."),
             ("1\n5\n2\n5 6\n", "0 -1", "5 is at index 0 and 6 is missing.")],
    gen=lambda r: [(lambda a, q: f"{len(a)}\n{line(a)}\n{len(q)}\n{line(q)}\n")(sorted(r.sample(range(-500, 500), n)), [r.randint(-520, 520) for _ in range(m)]) for n, m in ((1, 3), (5, 5), (50, 20), (400, 200))],
    solution='''import bisect
n = int(input())
a = list(map(int, input().split()))
q = int(input())
out = []
for x in map(int, input().split()):
    i = bisect.bisect_left(a, x)
    out.append(i if i < n and a[i] == x else -1)
print(*out)
''',
    approach="Binary search halves the search range each step by comparing the target with the middle element, so each query takes O(log n).")

add(id="sort-dutch-flag", topic="Searching and Sorting", difficulty="Medium", category="Placement interview",
    title="Sort 0s, 1s and 2s",
    description="An array contains only the values 0, 1 and 2. Sort it in a single pass without using a sorting library (the Dutch National Flag problem).",
    inputFormat="The first line contains n. The second line contains n values, each 0, 1 or 2.",
    outputFormat="Print the sorted array on one line.",
    constraints=["1 <= n <= 10^6"],
    samples=[("6\n2 0 2 1 1 0\n", "0 0 1 1 2 2", "Two 0s, two 1s and two 2s in order."),
             ("3\n2 1 0\n", "0 1 2", "Each value appears once.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, 0, 2))}\n" for n in (1, 2, 9, 100, 2000)] + ["4\n1 1 1 1\n"],
    solution='''n = int(input())
a = list(map(int, input().split()))
low, mid, high = 0, 0, n - 1
while mid <= high:
    if a[mid] == 0:
        a[low], a[mid] = a[mid], a[low]
        low += 1
        mid += 1
    elif a[mid] == 1:
        mid += 1
    else:
        a[mid], a[high] = a[high], a[mid]
        high -= 1
print(*a)
''',
    approach="Keep three regions: 0s before low, 1s between low and mid, 2s after high. Look at a[mid]: swap 0s to the front, leave 1s, swap 2s to the back. One pass, O(n) time, O(1) space.")

add(id="sort-first-last", topic="Searching and Sorting", difficulty="Medium", category="Competitive programming",
    title="First and Last Occurrence",
    description="Given a sorted array (values may repeat) and a target, find the first and last index of the target. If it doesn't appear, print -1 -1.",
    inputFormat="Line 1: n and target. Line 2: n sorted integers.",
    outputFormat="Print two integers: the first and last index (0-based).",
    constraints=["1 <= n <= 10^5", "-10^9 <= values, target <= 10^9"],
    samples=[("6 8\n5 7 7 8 8 10\n", "3 4", "The value 8 appears at indices 3 and 4."),
             ("6 6\n5 7 7 8 8 10\n", "-1 -1", "6 does not appear.")],
    gen=lambda r: [(lambda a, t: f"{len(a)} {t}\n{line(a)}\n")(sorted(arr(r, n, 0, k)), r.randint(0, k + 1)) for n, k in ((1, 1), (8, 3), (50, 10), (600, 40), (2000, 5))],
    solution='''import bisect
n, t = map(int, input().split())
a = list(map(int, input().split()))
lo = bisect.bisect_left(a, t)
if lo == n or a[lo] != t:
    print(-1, -1)
else:
    print(lo, bisect.bisect_right(a, t) - 1)
''',
    approach="Two binary searches: one for the first position where the value is >= target, one for the first position where it is > target. The last occurrence is one before the second. O(log n).")

add(id="sort-inversions", topic="Searching and Sorting", difficulty="Hard", category="Competitive programming",
    title="Count Inversions",
    description="An inversion is a pair of indices i < j with a[i] > a[j]. Count the inversions in the array.",
    inputFormat="The first line contains n. The second line contains n integers.",
    outputFormat="Print the number of inversions.",
    constraints=["1 <= n <= 10^5", "-10^9 <= a[i] <= 10^9", "The answer can exceed 32-bit integers."],
    samples=[("5\n2 4 1 3 5\n", "3", "The inversions are (2,1), (4,1) and (4,3)."),
             ("4\n4 3 2 1\n", "6", "Every pair is reversed: 4 x 3 / 2 = 6 pairs.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, -1000, 1000))}\n" for n in (1, 2, 10, 300, 5000)] + ["5\n1 1 1 1 1\n"],
    solution='''import sys
sys.setrecursionlimit(10000)
n = int(input())
a = list(map(int, input().split()))
def sort_count(xs):
    if len(xs) <= 1:
        return xs, 0
    mid = len(xs) // 2
    left, a1 = sort_count(xs[:mid])
    right, a2 = sort_count(xs[mid:])
    merged, count, i, j = [], a1 + a2, 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i]); i += 1
        else:
            merged.append(right[j]); j += 1
            count += len(left) - i
    merged += left[i:] + right[j:]
    return merged, count
print(sort_count(a)[1])
''',
    approach="Modified merge sort: while merging two sorted halves, whenever an element from the right half is placed first, it forms an inversion with every element still remaining in the left half. O(n log n).")

# ============================================================== HASHING
add(id="hash-first-unique", topic="Hashing", difficulty="Easy", category="Fundamentals",
    title="First Non-Repeating Character",
    description="Find the first character in the string that appears exactly once. If there is none, print -1.",
    inputFormat="One line containing a lowercase string s.",
    outputFormat="Print the first non-repeating character, or -1.",
    constraints=["1 <= |s| <= 10^5"],
    samples=[("leetcode\n", "l", "l appears once and comes first."),
             ("aabb\n", "-1", "Every character repeats.")],
    gen=lambda r: ["z\n", "loveleetcode\n", "aabbccd\n", "".join(r.choice("abc") for _ in range(50)) + "\n", "".join(r.choice("abcdefghij") for _ in range(400)) + "\n"],
    solution='''from collections import Counter
s = input().strip()
count = Counter(s)
for ch in s:
    if count[ch] == 1:
        print(ch)
        break
else:
    print(-1)
''',
    approach="Count every character with a hash map in one pass, then scan the string again and return the first character whose count is 1. O(n).")

add(id="hash-two-sum", topic="Hashing", difficulty="Easy", category="Placement interview",
    title="Two Sum",
    description="Find two different positions i < j with a[i] + a[j] = target. If several pairs work, choose the one with the smallest j, and for that j the smallest i. If no pair exists, print -1.",
    inputFormat="Line 1: n and target. Line 2: n integers.",
    outputFormat="Print i and j (0-based), or -1.",
    constraints=["2 <= n <= 10^5", "-10^9 <= a[i], target <= 10^9"],
    samples=[("4 9\n2 7 11 15\n", "0 1", "a[0] + a[1] = 2 + 7 = 9."),
             ("3 6\n3 2 4\n", "1 2", "2 + 4 = 6. Using 3 twice is not allowed because i and j must differ.")],
    gen=lambda r: [(lambda a: f"{len(a)} {r.randint(-30, 30)}\n{line(a)}\n")(arr(r, n, -20, 20)) for n in (2, 5, 12, 200, 1500)] + ["2 10\n5 5\n"],
    solution='''n, t = map(int, input().split())
a = list(map(int, input().split()))
first = {}
for j, x in enumerate(a):
    if t - x in first:
        print(first[t - x], j)
        break
    first.setdefault(x, j)
else:
    print(-1)
''',
    approach="Scan left to right, remembering the first index of every value in a hash map. For each j, check whether target - a[j] was seen earlier. The first hit has the smallest j, and storing only the first index gives the smallest i. O(n).")

add(id="hash-subarray-sum-k", topic="Hashing", difficulty="Medium", category="Placement interview",
    title="Count Subarrays with Sum K",
    description="Count the contiguous subarrays whose elements add up to exactly k. Elements can be negative.",
    inputFormat="Line 1: n and k. Line 2: n integers.",
    outputFormat="Print the number of subarrays with sum k.",
    constraints=["1 <= n <= 10^5", "-1000 <= a[i] <= 1000", "-10^7 <= k <= 10^7"],
    samples=[("3 2\n1 1 1\n", "2", "The subarrays [1,1] at positions 0-1 and 1-2 both sum to 2."),
             ("5 0\n1 -1 1 -1 1\n", "6", "Six subarrays sum to 0: [1,-1] twice, [-1,1] twice and [1,-1,1,-1] twice.")],
    gen=lambda r: [f"{n} {k}\n{line(arr(r, n, -3, 3))}\n" for n, k in ((1, 0), (6, 1), (40, 2), (500, 0), (3000, -4))],
    solution='''from collections import defaultdict
n, k = map(int, input().split())
a = list(map(int, input().split()))
seen = defaultdict(int)
seen[0] = 1
total = count = 0
for x in a:
    total += x
    count += seen[total - k]
    seen[total] += 1
print(count)
''',
    approach="A subarray (i, j] sums to k exactly when prefix[j] - prefix[i] = k. Keep a hash map of how often each prefix sum has occurred; at each position add the count of prefix sums equal to current - k. O(n).")

add(id="hash-top-word", topic="Hashing", difficulty="Medium", category="Real-world scenario",
    title="Most Frequent Word in Reviews",
    description="An online store wants the most common word in its customer reviews. Words are case-insensitive sequences of letters; every other character separates words. Print the most frequent word in lowercase. If there's a tie, print the alphabetically smallest one.",
    inputFormat="Line 1: m, the number of review lines. Next m lines: the reviews.",
    outputFormat="Print the most frequent word and its count, separated by a space.",
    constraints=["1 <= m <= 1000", "Each line has at most 1000 characters and at least one letter overall"],
    samples=[("2\nGreat phone, great battery!\nBattery life is great.\n", "great 3", "great appears 3 times and battery twice."),
             ("1\nok OK fine fine\n", "fine 2", "fine and ok both appear twice; fine comes first alphabetically.")],
    gen=lambda r: ["1\nWow\n", "3\nfast delivery\nslow delivery\nFAST refund, fast!\n", "2\na b c\nc b a\n", f"{20}\n" + "\n".join(" ".join(r.choice(["good", "bad", "okay", "price", "value", "Good!", "BAD."]) for _ in range(8)) for _ in range(20)) + "\n"],
    solution='''import re
from collections import Counter
m = int(input())
words = []
for _ in range(m):
    words += re.findall(r"[a-z]+", input().lower())
count = Counter(words)
word = min(count, key=lambda w: (-count[w], w))
print(word, count[word])
''',
    approach="Lowercase each line, extract runs of letters, and count them in a hash map. Choose the word with the highest count, breaking ties alphabetically. O(total characters).")

# ========================================================= TWO POINTERS
add(id="tp-remove-duplicates", topic="Two Pointers", difficulty="Easy", category="Fundamentals",
    title="Remove Duplicates from a Sorted Array",
    description="Given a sorted array, keep only the first copy of each value, preserving order.",
    inputFormat="Line 1: n. Line 2: n sorted integers.",
    outputFormat="Line 1: the number of unique values. Line 2: the unique values separated by spaces.",
    constraints=["1 <= n <= 10^5"],
    samples=[("7\n0 0 1 1 1 2 3\n", "4\n0 1 2 3", "The unique values are 0, 1, 2 and 3."),
             ("3\n5 5 5\n", "1\n5", "Only one unique value.")],
    gen=lambda r: [f"{n}\n{line(sorted(arr(r, n, 0, k)))}\n" for n, k in ((1, 0), (6, 2), (50, 20), (800, 100))],
    solution='''n = int(input())
a = list(map(int, input().split()))
write = 1
for read in range(1, n):
    if a[read] != a[write - 1]:
        a[write] = a[read]
        write += 1
print(write)
print(*a[:write])
''',
    approach="A slow pointer marks where the next unique value goes and a fast pointer scans. Copy a value only when it differs from the last kept value. O(n) time, O(1) extra space.")

add(id="tp-pair-sum-sorted", topic="Two Pointers", difficulty="Medium", category="Placement interview",
    title="Pair with Given Sum in a Sorted Array",
    description="Given a sorted array and a target, decide whether two elements at different positions add up to the target.",
    inputFormat="Line 1: n and target. Line 2: n sorted integers.",
    outputFormat="Print YES or NO.",
    constraints=["2 <= n <= 10^5"],
    samples=[("5 10\n1 3 4 6 9\n", "YES", "1 + 9 = 10 (4 + 6 also works)."),
             ("4 3\n2 2 3 5\n", "NO", "The smallest possible sum is 2 + 2 = 4, already more than 3.")],
    gen=lambda r: [f"{n} {t}\n{line(sorted(arr(r, n, -50, 50)))}\n" for n, t in ((2, 0), (5, 7), (30, 13), (300, -99), (1500, 61))],
    solution='''n, t = map(int, input().split())
a = list(map(int, input().split()))
i, j = 0, n - 1
found = False
while i < j:
    s = a[i] + a[j]
    if s == t:
        found = True
        break
    if s < t:
        i += 1
    else:
        j -= 1
print("YES" if found else "NO")
''',
    approach="Start with one pointer at each end. If the sum is too small, move the left pointer right; if too large, move the right pointer left. Sorting guarantees no valid pair is skipped. O(n).")

add(id="tp-container-water", topic="Two Pointers", difficulty="Medium", category="Placement interview",
    title="Container With Most Water",
    description="Vertical lines stand at positions 0..n-1 with the given heights. Two lines and the x-axis form a container. Find the maximum water it can hold: (j - i) x min(h[i], h[j]).",
    inputFormat="Line 1: n. Line 2: n heights.",
    outputFormat="Print the maximum area.",
    constraints=["2 <= n <= 10^5", "0 <= h[i] <= 10^4"],
    samples=[("9\n1 8 6 2 5 4 8 3 7\n", "49", "Lines at positions 1 (height 8) and 8 (height 7): width 7 x height 7 = 49."),
             ("2\n1 1\n", "1", "Width 1 x height 1.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, 0, 30))}\n" for n in (2, 3, 20, 400, 3000)],
    solution='''n = int(input())
h = list(map(int, input().split()))
i, j, best = 0, n - 1, 0
while i < j:
    best = max(best, (j - i) * min(h[i], h[j]))
    if h[i] < h[j]:
        i += 1
    else:
        j -= 1
print(best)
''',
    approach="Start with the widest container. The shorter line limits the height, so moving the taller line can never help; move the shorter one inward. O(n).")

add(id="tp-three-sum", topic="Two Pointers", difficulty="Hard", category="Competitive programming",
    title="Count Zero-Sum Triplets",
    description="Count the distinct value-triplets (a, b, c) with a <= b <= c, chosen from different positions of the array, such that a + b + c = 0. Triplets with the same three values count once.",
    inputFormat="Line 1: n. Line 2: n integers.",
    outputFormat="Print the number of distinct triplets.",
    constraints=["3 <= n <= 3000", "-10^5 <= a[i] <= 10^5"],
    samples=[("6\n-1 0 1 2 -1 -4\n", "2", "The distinct triplets are (-1, -1, 2) and (-1, 0, 1)."),
             ("3\n0 0 0\n", "1", "Only (0, 0, 0).")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, -12, 12))}\n" for n in (3, 8, 40, 300, 1200)] + ["4\n1 2 3 4\n"],
    solution='''n = int(input())
a = sorted(map(int, input().split()))
count = 0
for i in range(n - 2):
    if i and a[i] == a[i - 1]:
        continue
    lo, hi = i + 1, n - 1
    while lo < hi:
        s = a[i] + a[lo] + a[hi]
        if s < 0:
            lo += 1
        elif s > 0:
            hi -= 1
        else:
            count += 1
            lo += 1
            while lo < hi and a[lo] == a[lo - 1]:
                lo += 1
            hi -= 1
print(count)
''',
    approach="Sort, fix the smallest value a[i], and find pairs in the rest with two pointers. Skip equal neighbours so each value-triplet is counted once. O(n^2).")

# ===================================================== STACKS AND QUEUES
add(id="stk-balanced", topic="Stacks and Queues", difficulty="Easy", category="Fundamentals",
    title="Balanced Brackets",
    description="A string contains only the characters ( ) [ ] { }. It is balanced if every opening bracket is closed by the same type in the correct order. Decide whether it is balanced.",
    inputFormat="One line with the bracket string.",
    outputFormat="Print YES or NO.",
    constraints=["1 <= length <= 10^5"],
    samples=[("{[()]}()\n", "YES", "Every bracket closes the most recent unclosed bracket of the same type."),
             ("([)]\n", "NO", "] tries to close ( before ) has closed it.")],
    gen=lambda r: ["(\n", ")(\n", "()[]{}\n", "{{{{}}}}\n", "".join(r.choice("()[]{}") for _ in range(40)) + "\n", "(" * 500 + ")" * 500 + "\n"],
    solution='''s = input().strip()
pairs = {")": "(", "]": "[", "}": "{"}
stack = []
ok = True
for ch in s:
    if ch in "([{":
        stack.append(ch)
    elif not stack or stack.pop() != pairs[ch]:
        ok = False
        break
print("YES" if ok and not stack else "NO")
''',
    approach="Push opening brackets onto a stack. A closing bracket must match the top of the stack. At the end the stack must be empty. O(n).")

add(id="stk-next-greater", topic="Stacks and Queues", difficulty="Medium", category="Placement interview",
    title="Next Greater Element",
    description="For each element, find the first element to its right that is strictly greater. If none exists, use -1.",
    inputFormat="Line 1: n. Line 2: n integers.",
    outputFormat="Print n answers separated by spaces.",
    constraints=["1 <= n <= 10^5"],
    samples=[("5\n4 5 2 25 10\n", "5 25 25 -1 -1", "4 -> 5, 5 -> 25, 2 -> 25, and nothing to the right of 25 or 10 is greater."),
             ("3\n3 2 1\n", "-1 -1 -1", "The array is decreasing.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, 0, 50))}\n" for n in (1, 6, 60, 900, 4000)],
    solution='''n = int(input())
a = list(map(int, input().split()))
ans = [-1] * n
stack = []
for i, x in enumerate(a):
    while stack and a[stack[-1]] < x:
        ans[stack.pop()] = x
    stack.append(i)
print(*ans)
''',
    approach="Keep a stack of indices still waiting for a greater element (their values are decreasing). Each new value resolves every smaller waiting value. Every index is pushed and popped once: O(n).")

add(id="stk-stock-span", topic="Stacks and Queues", difficulty="Medium", category="Real-world scenario",
    title="Stock Price Span",
    description="For each day's stock price, the span is the number of consecutive days up to and including today on which the price was less than or equal to today's price. Compute the span for every day.",
    inputFormat="Line 1: n. Line 2: n daily prices.",
    outputFormat="Print n spans separated by spaces.",
    constraints=["1 <= n <= 10^5", "1 <= price <= 10^5"],
    samples=[("7\n100 80 60 70 60 75 85\n", "1 1 1 2 1 4 6", "On day 6 (price 75) the prices 60, 70, 60, 75 are all <= 75, so the span is 4."),
             ("3\n10 20 30\n", "1 2 3", "Prices rise every day.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, 1, 60))}\n" for n in (1, 8, 80, 1000, 4000)],
    solution='''n = int(input())
p = list(map(int, input().split()))
stack = []
out = []
for i, x in enumerate(p):
    while stack and p[stack[-1]] <= x:
        stack.pop()
    out.append(i + 1 if not stack else i - stack[-1])
    stack.append(i)
print(*out)
''',
    approach="Keep a stack of days with strictly higher prices. Pop every day with a price <= today; the span reaches back to the remaining top of the stack. O(n).")

add(id="stk-histogram", topic="Stacks and Queues", difficulty="Hard", category="Competitive programming",
    title="Largest Rectangle in a Histogram",
    description="Bars of width 1 have the given heights. Find the area of the largest rectangle that fits entirely inside the histogram.",
    inputFormat="Line 1: n. Line 2: n heights.",
    outputFormat="Print the largest area.",
    constraints=["1 <= n <= 10^5", "0 <= h[i] <= 10^4"],
    samples=[("6\n2 1 5 6 2 3\n", "10", "The bars of height 5 and 6 form a rectangle of height 5 and width 2."),
             ("2\n2 4\n", "4", "Either the single bar of height 4, or height 2 across both bars.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, 0, 20))}\n" for n in (1, 5, 50, 700, 4000)],
    solution='''n = int(input())
h = list(map(int, input().split())) + [0]
stack = []
best = 0
for i, x in enumerate(h):
    start = i
    while stack and stack[-1][1] >= x:
        idx, height = stack.pop()
        best = max(best, height * (i - idx))
        start = idx
    stack.append((start, x))
print(best)
''',
    approach="Keep a stack of bars with increasing heights and where each could start. When a lower bar arrives, every taller bar on the stack can't extend further, so compute its rectangle. A sentinel 0 flushes the stack at the end. O(n).")

# ========================================================== LINKED LISTS
add(id="ll-reverse", topic="Linked Lists", difficulty="Easy", category="Fundamentals",
    title="Reverse a Linked List",
    description="A singly linked list is given by its node values from head to tail. Reverse the list and print it.",
    inputFormat="Line 1: n. Line 2: n node values from head to tail.",
    outputFormat="Print the reversed list's values from head to tail.",
    constraints=["1 <= n <= 10^5"],
    samples=[("5\n1 2 3 4 5\n", "5 4 3 2 1", "Reversing the next-pointers makes 5 the new head."),
             ("1\n42\n", "42", "A single node is already reversed.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, -99, 99))}\n" for n in (2, 3, 30, 500)],
    solution='''class Node:
    def __init__(self, val, nxt=None):
        self.val, self.next = val, nxt
n = int(input())
head = None
for v in reversed(list(map(int, input().split()))):
    head = Node(v, head)
prev, cur = None, head
while cur:
    cur.next, prev, cur = prev, cur, cur.next
out = []
while prev:
    out.append(prev.val)
    prev = prev.next
print(*out)
''',
    approach="Walk the list once, pointing each node's next back to the previous node. Keep three references: previous, current and next. O(n) time, O(1) extra space.")

add(id="ll-middle", topic="Linked Lists", difficulty="Easy", category="Placement interview",
    title="Middle of a Linked List",
    description="Return the value of the middle node. If there are two middle nodes, return the second one.",
    inputFormat="Line 1: n. Line 2: n node values.",
    outputFormat="Print the middle node's value.",
    constraints=["1 <= n <= 10^5"],
    samples=[("5\n1 2 3 4 5\n", "3", "With 5 nodes, the third node is the middle."),
             ("6\n1 2 3 4 5 6\n", "4", "With 6 nodes the middles are 3 and 4; take the second.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, 0, 99))}\n" for n in (1, 2, 7, 64, 333)],
    solution='''n = int(input())
values = list(map(int, input().split()))
nxt = list(range(1, n)) + [None]
slow = fast = 0
while fast is not None and nxt[fast] is not None:
    slow = nxt[slow]
    fast = nxt[nxt[fast]]
print(values[slow])
''',
    approach="Slow and fast pointers: the slow pointer moves one node while the fast pointer moves two. When the fast pointer reaches the end, the slow pointer is at the middle. O(n).")

add(id="ll-remove-nth", topic="Linked Lists", difficulty="Medium", category="Placement interview",
    title="Remove the N-th Node from the End",
    description="Remove the k-th node counted from the end of the list (k = 1 is the last node) and print the remaining list. If the list becomes empty, print EMPTY.",
    inputFormat="Line 1: n and k. Line 2: n node values.",
    outputFormat="Print the remaining values, or EMPTY.",
    constraints=["1 <= k <= n <= 10^5"],
    samples=[("5 2\n1 2 3 4 5\n", "1 2 3 5", "The 2nd node from the end has value 4."),
             ("1 1\n9\n", "EMPTY", "Removing the only node leaves an empty list.")],
    gen=lambda r: [(lambda n: f"{n} {r.randint(1, n)}\n{line(arr(r, n, 0, 50))}\n")(n) for n in (2, 3, 10, 200, 1000)],
    solution='''n, k = map(int, input().split())
vals = list(map(int, input().split()))
nxt = list(range(1, n)) + [None]
dummy_next = 0
fast = 0
for _ in range(k):
    fast = nxt[fast]
slow = None
while fast is not None:
    fast = nxt[fast]
    slow = 0 if slow is None else nxt[slow]
if slow is None:
    dummy_next = nxt[0]
else:
    nxt[slow] = nxt[nxt[slow]]
head = dummy_next if slow is None else 0
out = []
while head is not None:
    out.append(vals[head])
    head = nxt[head]
print(*out if out else ["EMPTY"])
''',
    approach="Move a fast pointer k nodes ahead, then move both pointers until the fast one falls off the end. The slow pointer is then just before the node to delete. A dummy start handles deleting the head. One pass, O(n).")

add(id="ll-merge-sorted", topic="Linked Lists", difficulty="Medium", category="Competitive programming",
    title="Merge Two Sorted Lists",
    description="Two linked lists are each sorted in non-decreasing order. Merge them into one sorted list.",
    inputFormat="Line 1: n, then n values. Line 2: m, then m values. (n or m can be 0.)",
    outputFormat="Print the merged list, or EMPTY if both are empty.",
    constraints=["0 <= n, m <= 10^5"],
    samples=[("3 1 2 4\n3 1 3 4\n", "1 1 2 3 4 4", "Repeatedly take the smaller head of the two lists."),
             ("0\n2 0 5\n", "0 5", "The first list is empty.")],
    gen=lambda r: [f"{a} {line(sorted(arr(r, a, -20, 20)))}".strip() + "\n" + f"{b} {line(sorted(arr(r, b, -20, 20)))}".strip() + "\n" for a, b in ((0, 0), (1, 0), (4, 6), (60, 45), (700, 900))],
    solution='''def read():
    parts = list(map(int, input().split()))
    return parts[1:1 + parts[0]]
a, b = read(), read()
i = j = 0
out = []
while i < len(a) and j < len(b):
    if a[i] <= b[j]:
        out.append(a[i]); i += 1
    else:
        out.append(b[j]); j += 1
out += a[i:] + b[j:]
print(*out if out else ["EMPTY"])
''',
    approach="Compare the heads of both lists and attach the smaller one to the result, then advance that list. When one list runs out, attach the rest of the other. O(n + m).")

add(id="ll-k-group", topic="Linked Lists", difficulty="Hard", category="Competitive programming",
    title="Reverse Nodes in Groups of K",
    description="Reverse the nodes of the list k at a time. If the number of nodes left at the end is less than k, keep them in their original order.",
    inputFormat="Line 1: n and k. Line 2: n node values.",
    outputFormat="Print the resulting list.",
    constraints=["1 <= k <= n <= 10^5"],
    samples=[("5 2\n1 2 3 4 5\n", "2 1 4 3 5", "Groups [1,2] and [3,4] are reversed; 5 is alone and stays."),
             ("5 3\n1 2 3 4 5\n", "3 2 1 4 5", "Only one full group of 3; the last two nodes stay as they are.")],
    gen=lambda r: [(lambda n: f"{n} {r.randint(1, n)}\n{line(arr(r, n, 0, 99))}\n")(n) for n in (1, 4, 9, 100, 1000)],
    solution='''n, k = map(int, input().split())
a = list(map(int, input().split()))
out = []
for start in range(0, n, k):
    group = a[start:start + k]
    out += group[::-1] if len(group) == k else group
print(*out)
''',
    approach="Process the list in blocks of k. For each full block, reverse its links (head becomes tail) and connect it to the previous block; a final partial block is left untouched. O(n).")

# ============================================================= RECURSION
add(id="rec-digit-sum", topic="Recursion", difficulty="Easy", category="Fundamentals",
    title="Digital Root",
    description="Repeatedly add the digits of a non-negative integer until a single digit remains. Print that digit. Solve it recursively.",
    inputFormat="One integer n.",
    outputFormat="Print the single-digit result.",
    constraints=["0 <= n <= 10^18"],
    samples=[("9875\n", "2", "9 + 8 + 7 + 5 = 29, then 2 + 9 = 11, then 1 + 1 = 2."),
             ("7\n", "7", "7 is already a single digit.")],
    gen=lambda r: ["0\n", "10\n", "999999999999999999\n", f"{r.randint(10**9, 10**18)}\n", f"{r.randint(100, 9999)}\n"],
    solution='''def digit_sum(n):
    return n if n < 10 else n % 10 + digit_sum(n // 10)
def root(n):
    return n if n < 10 else root(digit_sum(n))
print(root(int(input())))
''',
    approach="digit_sum(n) = last digit + digit_sum(n // 10), with single digits as the base case. Apply it again until the result has one digit.")

add(id="rec-hanoi", topic="Recursion", difficulty="Medium", category="Fundamentals",
    title="Tower of Hanoi",
    description="Move n disks from rod A to rod C using rod B, moving one disk at a time and never placing a larger disk on a smaller one. Print the minimum number of moves, then every move.",
    inputFormat="One integer n.",
    outputFormat="First line: the number of moves. Then one line per move: Move disk d from X to Y.",
    constraints=["1 <= n <= 10"],
    samples=[("2\n", "3\nMove disk 1 from A to B\nMove disk 2 from A to C\nMove disk 1 from B to C", "Move the small disk out of the way, move the big disk, then put the small disk back on top."),
             ("1\n", "1\nMove disk 1 from A to C", "One disk moves directly.")],
    gen=lambda r: ["3\n", "4\n", "6\n", "8\n"],
    solution='''moves = []
def hanoi(n, src, aux, dst):
    if n == 0:
        return
    hanoi(n - 1, src, dst, aux)
    moves.append(f"Move disk {n} from {src} to {dst}")
    hanoi(n - 1, aux, src, dst)
hanoi(int(input()), "A", "B", "C")
print(len(moves))
print("\\n".join(moves))
''',
    approach="To move n disks: move n-1 disks to the helper rod, move the largest disk to the target, then move the n-1 disks onto it. This takes 2^n - 1 moves.")

add(id="rec-parentheses", topic="Recursion", difficulty="Medium", category="Placement interview",
    title="Generate Balanced Parentheses",
    description="Print every balanced string of n pairs of parentheses, in lexicographic order where '(' comes before ')'.",
    inputFormat="One integer n.",
    outputFormat="One string per line, in order.",
    constraints=["1 <= n <= 8"],
    samples=[("3\n", "((()))\n(()())\n(())()\n()(())\n()()()", "There are 5 balanced strings of 3 pairs (the 3rd Catalan number)."),
             ("1\n", "()", "Only one string.")],
    gen=lambda r: ["2\n", "4\n", "5\n", "6\n"],
    solution='''n = int(input())
out = []
def build(s, opened, closed):
    if len(s) == 2 * n:
        out.append(s)
        return
    if opened < n:
        build(s + "(", opened + 1, closed)
    if closed < opened:
        build(s + ")", opened, closed + 1)
build("", 0, 0)
print("\\n".join(out))
''',
    approach="Backtracking: add '(' while fewer than n are open, and add ')' only when it closes an open one. Trying '(' first produces lexicographic order.")

add(id="rec-n-queens", topic="Recursion", difficulty="Hard", category="Competitive programming",
    title="N-Queens Count",
    description="Count the ways to place n queens on an n x n chessboard so that no two queens attack each other (no shared row, column or diagonal).",
    inputFormat="One integer n.",
    outputFormat="Print the number of solutions.",
    constraints=["1 <= n <= 11"],
    samples=[("4\n", "2", "There are exactly 2 ways to place 4 non-attacking queens."),
             ("3\n", "0", "No arrangement works on a 3 x 3 board.")],
    gen=lambda r: ["1\n", "2\n", "5\n", "6\n", "8\n"],
    solution='''n = int(input())
count = 0
cols, d1, d2 = set(), set(), set()
def place(row):
    global count
    if row == n:
        count += 1
        return
    for c in range(n):
        if c in cols or row - c in d1 or row + c in d2:
            continue
        cols.add(c); d1.add(row - c); d2.add(row + c)
        place(row + 1)
        cols.remove(c); d1.remove(row - c); d2.remove(row + c)
place(0)
print(count)
''',
    approach="Place one queen per row with backtracking. Sets of used columns and diagonals (row - col and row + col) let each check run in O(1).")

# ===================================================== BASIC MATHEMATICS
add(id="math-gcd-lcm", topic="Basic Mathematics", difficulty="Easy", category="Fundamentals",
    title="GCD and LCM",
    description="Compute the greatest common divisor and the least common multiple of two positive integers.",
    inputFormat="Two integers a and b.",
    outputFormat="Print the GCD and the LCM separated by a space.",
    constraints=["1 <= a, b <= 10^9"],
    samples=[("12 18\n", "6 36", "The largest number dividing both is 6, and 12 x 18 / 6 = 36."),
             ("7 5\n", "1 35", "7 and 5 share no factor, so the LCM is their product.")],
    gen=lambda r: ["1 1\n", "1000000000 999999999\n", f"{r.randint(1, 10**6)} {r.randint(1, 10**6)}\n", "48 180\n", "17 17\n"],
    solution='''a, b = map(int, input().split())
x, y = a, b
while y:
    x, y = y, x % y
print(x, a // x * b)
''',
    approach="Euclid's algorithm: gcd(a, b) = gcd(b, a mod b) until the remainder is 0. Then lcm = a / gcd x b (divide first to avoid overflow).")

add(id="math-prime-queries", topic="Basic Mathematics", difficulty="Easy", category="Placement interview",
    title="Prime Check",
    description="For each query number, decide whether it is prime.",
    inputFormat="Line 1: q. Line 2: q integers.",
    outputFormat="Print YES or NO for each query, separated by spaces.",
    constraints=["1 <= q <= 1000", "1 <= x <= 10^9"],
    samples=[("4\n2 15 17 1\n", "YES NO YES NO", "2 and 17 are prime; 15 = 3 x 5; 1 is not prime by definition."),
             ("1\n97\n", "YES", "97 has no divisor between 2 and 9.")],
    gen=lambda r: [f"{q}\n{line([r.randint(1, 10**6) for _ in range(q)])}\n" for q in (5, 30, 200)] + ["3\n999999937 1000000000 4\n"],
    solution='''def is_prime(x):
    if x < 2:
        return False
    if x % 2 == 0:
        return x == 2
    d = 3
    while d * d <= x:
        if x % d == 0:
            return False
        d += 2
    return True
q = int(input())
print(*("YES" if is_prime(x) else "NO" for x in map(int, input().split())))
''',
    approach="A composite number has a divisor no larger than its square root, so trial division up to sqrt(x) is enough. Skipping even divisors halves the work. O(sqrt(x)) per query.")

add(id="math-sieve", topic="Basic Mathematics", difficulty="Medium", category="Placement interview",
    title="Count Primes up to N",
    description="Count how many prime numbers are less than or equal to n.",
    inputFormat="One integer n.",
    outputFormat="Print the count.",
    constraints=["1 <= n <= 10^7"],
    samples=[("10\n", "4", "The primes up to 10 are 2, 3, 5 and 7."),
             ("1\n", "0", "There are no primes below 2.")],
    gen=lambda r: ["2\n", "100\n", "1000\n", "99991\n", "1000000\n"],
    solution='''n = int(input())
if n < 2:
    print(0)
else:
    sieve = bytearray([1]) * (n + 1)
    sieve[0] = sieve[1] = 0
    i = 2
    while i * i <= n:
        if sieve[i]:
            sieve[i * i::i] = bytearray(len(range(i * i, n + 1, i)))
        i += 1
    print(sum(sieve))
''',
    approach="Sieve of Eratosthenes: mark every multiple of each prime, starting from its square, as composite. The unmarked numbers are prime. O(n log log n).")

add(id="math-mod-pow", topic="Basic Mathematics", difficulty="Medium", category="Competitive programming",
    title="Modular Exponentiation",
    description="Compute a^b mod (10^9 + 7) for very large exponents.",
    inputFormat="Two integers a and b.",
    outputFormat="Print a^b mod 1000000007.",
    constraints=["0 <= a <= 10^9", "0 <= b <= 10^18"],
    samples=[("2 10\n", "1024", "2^10 = 1024, which is smaller than the modulus."),
             ("3 0\n", "1", "Anything to the power 0 is 1.")],
    gen=lambda r: ["0 0\n", "0 5\n", "1000000006 2\n", f"{r.randint(1, 10**9)} {r.randint(10**17, 10**18)}\n", "123456789 987654321\n"],
    solution='''a, b = map(int, input().split())
MOD = 1_000_000_007
result, base = 1, a % MOD
while b:
    if b & 1:
        result = result * base % MOD
    base = base * base % MOD
    b >>= 1
print(result % MOD)
''',
    approach="Binary exponentiation: square the base for every bit of the exponent and multiply it into the result when the bit is 1. O(log b) multiplications. (0^0 is taken as 1.)")

add(id="math-trailing-zeros", topic="Basic Mathematics", difficulty="Medium", category="Placement interview",
    title="Trailing Zeros in N Factorial",
    description="Count the zeros at the end of n! (n factorial).",
    inputFormat="One integer n.",
    outputFormat="Print the number of trailing zeros.",
    constraints=["0 <= n <= 10^18"],
    samples=[("10\n", "2", "10! = 3628800, which ends in two zeros."),
             ("4\n", "0", "4! = 24.")],
    gen=lambda r: ["0\n", "5\n", "25\n", "100\n", "1000000000000000000\n"],
    solution='''n = int(input())
count, p = 0, 5
while p <= n:
    count += n // p
    p *= 5
print(count)
''',
    approach="Each trailing zero needs a factor 10 = 2 x 5, and factors of 2 are plentiful, so count factors of 5: n/5 + n/25 + n/125 + ... O(log n).")

# =================================================== DYNAMIC PROGRAMMING
add(id="dp-stairs", topic="Dynamic Programming", difficulty="Easy", category="Fundamentals",
    title="Climbing Stairs",
    description="You climb a staircase of n steps, taking 1 or 2 steps at a time. Count the distinct ways to reach the top, modulo 10^9 + 7.",
    inputFormat="One integer n.",
    outputFormat="Print the number of ways mod 1000000007.",
    constraints=["1 <= n <= 10^6"],
    samples=[("3\n", "3", "1+1+1, 1+2 and 2+1."),
             ("5\n", "8", "ways(n) = ways(n-1) + ways(n-2): 1, 2, 3, 5, 8.")],
    gen=lambda r: ["1\n", "2\n", "10\n", "45\n", "1000\n", "100000\n"],
    solution='''n = int(input())
MOD = 1_000_000_007
a, b = 1, 1
for _ in range(n - 1):
    a, b = b, (a + b) % MOD
print(b)
''',
    approach="The last move is either 1 step or 2 steps, so ways(n) = ways(n-1) + ways(n-2). Keep only the last two values. O(n) time, O(1) space.")

add(id="dp-coin-change", topic="Dynamic Programming", difficulty="Medium", category="Real-world scenario",
    title="Minimum Coins for Change",
    description="A vending machine must return an exact amount using the fewest coins. Coin values are given and each can be used any number of times. Print the minimum number of coins, or -1 if the amount can't be made.",
    inputFormat="Line 1: m (number of coin types) and the amount. Line 2: m coin values.",
    outputFormat="Print the minimum number of coins, or -1.",
    constraints=["1 <= m <= 50", "1 <= coin <= 10^4", "0 <= amount <= 10^5"],
    samples=[("3 11\n1 2 5\n", "3", "11 = 5 + 5 + 1."),
             ("1 3\n2\n", "-1", "Only 2s are available, so an odd amount is impossible.")],
    gen=lambda r: ["1 0\n5\n", "3 7\n2 4 6\n", "2 6249\n186 419\n", "4 9999\n1 5 10 25\n", f"5 {r.randint(500, 3000)}\n{line(r.sample(range(3, 60), 5))}\n"],
    solution='''m, amount = map(int, input().split())
coins = list(map(int, input().split()))
INF = float("inf")
dp = [0] + [INF] * amount
for value in range(1, amount + 1):
    for c in coins:
        if c <= value and dp[value - c] + 1 < dp[value]:
            dp[value] = dp[value - c] + 1
print(dp[amount] if dp[amount] != INF else -1)
''',
    approach="dp[x] = fewest coins for amount x = 1 + min(dp[x - c]) over every coin c <= x, with dp[0] = 0. Build it from 0 up to the amount. O(amount x m).")

add(id="dp-lis", topic="Dynamic Programming", difficulty="Medium", category="Placement interview",
    title="Longest Increasing Subsequence",
    description="Find the length of the longest strictly increasing subsequence (not necessarily contiguous).",
    inputFormat="Line 1: n. Line 2: n integers.",
    outputFormat="Print the length of the LIS.",
    constraints=["1 <= n <= 10^5", "-10^9 <= a[i] <= 10^9"],
    samples=[("8\n10 9 2 5 3 7 101 18\n", "4", "One LIS is 2, 3, 7, 101."),
             ("4\n7 7 7 7\n", "1", "Strictly increasing, so equal values can't be chained.")],
    gen=lambda r: [f"{n}\n{line(arr(r, n, -100, 100))}\n" for n in (1, 6, 50, 600, 4000)],
    solution='''import bisect
n = int(input())
tails = []
for x in map(int, input().split()):
    i = bisect.bisect_left(tails, x)
    if i == len(tails):
        tails.append(x)
    else:
        tails[i] = x
print(len(tails))
''',
    approach="tails[k] is the smallest possible tail of an increasing subsequence of length k+1. Each value replaces the first tail >= it (binary search) or extends the list. O(n log n).")

add(id="dp-knapsack", topic="Dynamic Programming", difficulty="Medium", category="Placement interview",
    title="0/1 Knapsack",
    description="Each item has a weight and a value and can be taken at most once. Find the maximum total value that fits in a bag of capacity W.",
    inputFormat="Line 1: n and W. Next n lines: weight and value of each item.",
    outputFormat="Print the maximum value.",
    constraints=["1 <= n <= 100", "1 <= W <= 10^4", "1 <= weight <= 10^4", "0 <= value <= 10^6"],
    samples=[("3 50\n10 60\n20 100\n30 120\n", "220", "Take the items of weight 20 and 30: value 100 + 120 = 220."),
             ("2 1\n2 5\n3 9\n", "0", "Nothing fits in a bag of capacity 1.")],
    gen=lambda r: [(lambda n, W: f"{n} {W}\n" + "".join(f"{r.randint(1, max(1, W // 2))} {r.randint(0, 100)}\n" for _ in range(n)))(n, W) for n, W in ((1, 5), (5, 10), (20, 100), (60, 1000), (100, 5000))],
    solution='''n, W = map(int, input().split())
best = [0] * (W + 1)
for _ in range(n):
    w, v = map(int, input().split())
    for cap in range(W, w - 1, -1):
        if best[cap - w] + v > best[cap]:
            best[cap] = best[cap - w] + v
print(best[W])
''',
    approach="best[c] = best value with capacity c. For each item, update capacities from high to low so the item is used at most once: best[c] = max(best[c], best[c - w] + v). O(n x W).")

add(id="dp-edit-distance", topic="Dynamic Programming", difficulty="Hard", category="Competitive programming",
    title="Edit Distance",
    description="Find the minimum number of single-character insertions, deletions or replacements needed to turn word1 into word2.",
    inputFormat="Line 1: word1. Line 2: word2. (Lowercase letters; a word may be empty, given as an empty line.)",
    outputFormat="Print the edit distance.",
    constraints=["0 <= length <= 2000"],
    samples=[("horse\nros\n", "3", "horse -> rorse (replace h) -> rose (delete r) -> ros (delete e)."),
             ("intention\nexecution\n", "5", "Five edits are needed; no shorter sequence exists.")],
    gen=lambda r: ["abc\nabc\n", "a\nb\n", "kitten\nsitting\n", "".join(r.choice("ab") for _ in range(60)) + "\n" + "".join(r.choice("ab") for _ in range(70)) + "\n", "".join(r.choice("abcde") for _ in range(400)) + "\n" + "".join(r.choice("abcde") for _ in range(350)) + "\n"],
    solution='''import sys
lines = sys.stdin.read().split("\\n")
a = lines[0].strip() if len(lines) > 0 else ""
b = lines[1].strip() if len(lines) > 1 else ""
prev = list(range(len(b) + 1))
for i in range(1, len(a) + 1):
    cur = [i] + [0] * len(b)
    for j in range(1, len(b) + 1):
        if a[i - 1] == b[j - 1]:
            cur[j] = prev[j - 1]
        else:
            cur[j] = 1 + min(prev[j - 1], prev[j], cur[j - 1])
    prev = cur
print(prev[len(b)])
''',
    approach="dp[i][j] = edits to turn the first i letters of word1 into the first j of word2. Equal letters cost nothing; otherwise take 1 + the best of replace, delete or insert. Keep one row at a time. O(n x m).")

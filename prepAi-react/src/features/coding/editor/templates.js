// Starter programs for each language. Every problem reads standard input and
// prints to standard output, so the same templates work for all problems.
// (tools/e2e_judge.js checks that each one compiles and runs.)

export const LANGUAGE_TEMPLATES = {
  Python: `import sys


def main():
    data = sys.stdin.read().split()
    # Write your solution here.
    # Example: n = int(data[0])


if __name__ == "__main__":
    main()
`,
  C: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    // Read input with scanf and print the answer with printf.
    // Example: int n; scanf("%d", &n);

    return 0;
}
`,
  "C++": `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Read input with cin and print the answer with cout.
    // Example: int n; cin >> n;

    return 0;
}
`,
  Java: `import java.io.*;
import java.util.*;

// Judge0 runs the class named Main, so keep this class name.
public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        // Read input with reader.readLine() and print with System.out.println.

    }
}
`,
  JavaScript: `const input = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/);

// Write your solution here.
// Example: const n = Number(input[0]);
`,
};

export const EDITOR_LANGUAGES = ["Python", "C", "C++", "Java", "JavaScript"];

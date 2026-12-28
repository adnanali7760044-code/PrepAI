import { Box, Chip, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";

import { colors } from "../../../theme/editorTokens";

const mono = {
  fontFamily: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
  fontSize: "13.5px",
  lineHeight: 1.6,
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
};

function Pre({ children, tone, empty = "(empty)" }) {
  return (
    <Box
      component="pre"
      className="prepai-mono"
      sx={{
        ...mono,
        m: 0,
        p: 1.5,
        minHeight: 64,
        maxHeight: 260,
        overflow: "auto",
        bgcolor: "#000000",
        borderRadius: "12px",
        border: `1px solid ${colors.borderSoft}`,
        color: tone === "error" ? "#FF9C9C" : "#E6EDF3",
      }}
    >
      {children && String(children).length ? children : <Box component="span" sx={{ color: colors.textMuted }}>{empty}</Box>}
    </Box>
  );
}

function TestRow({ test }) {
  return (
    <Box sx={{ border: `1px solid ${colors.borderSoft}`, borderRadius: "14px", p: 1.5 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 0.75 }}>
        {test.passed ? (
          <CheckCircleRoundedIcon sx={{ color: colors.success, fontSize: 20 }} />
        ) : (
          <CancelRoundedIcon sx={{ color: colors.danger, fontSize: 20 }} />
        )}
        <Typography sx={{ fontWeight: 700, fontSize: "1.02rem" }}>
          Test {test.index} {test.hidden ? "(hidden)" : "(sample)"}
        </Typography>
        <Typography sx={{ color: test.passed ? colors.success : colors.danger, fontSize: "1rem" }}>{test.status}</Typography>
        {test.time != null && (
          <Typography sx={{ color: colors.textMuted, fontSize: "0.92rem" }}>
            {Number(test.time).toFixed(2)} s{test.memory ? `, ${Math.round(test.memory / 1024)} MB` : ""}
          </Typography>
        )}
        {test.hidden && <LockRoundedIcon titleAccess="Hidden test" sx={{ fontSize: 16, color: colors.textMuted }} />}
      </Stack>
      {!test.hidden && !test.passed && (
        <Stack spacing={1} sx={{ mt: 1.25 }}>
          <Typography sx={{ fontSize: "0.92rem", color: colors.textSecondary }}>Input</Typography>
          <Pre>{test.input}</Pre>
          <Stack direction={{ xs: "column", md: "row" }} spacing={1}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: "0.92rem", color: colors.textSecondary }}>Expected</Typography>
              <Pre>{test.expected}</Pre>
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: "0.92rem", color: colors.textSecondary }}>Your output</Typography>
              <Pre>{test.actual}</Pre>
            </Box>
          </Stack>
        </Stack>
      )}
      {test.error && (
        <Box sx={{ mt: 1.25 }}>
          <Pre tone="error">{test.error}</Pre>
        </Box>
      )}
    </Box>
  );
}

// Input / Output / Errors / Tests panel under the editor.
export default function ResultPanel({ tab, onTab, stdin, onStdin, run, judge, sampleTests, onUseSample }) {
  const result = run?.result;
  const errorText = result ? [result.compileOutput, result.stderr, result.message].filter(Boolean).join("\n") : "";

  return (
    <Box>
      <Tabs
        value={tab}
        onChange={(_, value) => onTab(value)}
        variant="scrollable"
        allowScrollButtonsMobile
        aria-label="Run and test results"
        sx={{ minHeight: 44, borderBottom: `1px solid ${colors.borderSoft}`, "& .MuiTab-root": { minHeight: 44, fontSize: "1.02rem", fontWeight: 700 } }}
      >
        <Tab value="input" label="Input" />
        <Tab value="output" label="Output" />
        <Tab value="errors" label={errorText ? "Errors (1)" : "Errors"} />
        <Tab value="tests" label={judge?.judged ? `Tests ${judge.passedCount}/${judge.totalCount}` : "Tests"} />
      </Tabs>

      <Box sx={{ p: { xs: 1.5, sm: 2 } }} role="tabpanel">
        {tab === "input" && (
          <Stack spacing={1.25}>
            <Typography sx={{ color: colors.textSecondary, fontSize: "0.98rem" }}>
              Custom input sent to your program on <b>Run</b> (standard input).
            </Typography>
            <TextField
              multiline
              minRows={4}
              maxRows={10}
              value={stdin}
              onChange={(event) => onStdin(event.target.value)}
              placeholder="Type input here"
              slotProps={{ input: { className: "prepai-mono", sx: { ...mono, bgcolor: "#000000", alignItems: "flex-start" } } }}
            />
            {sampleTests?.length > 0 && (
              <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
                {sampleTests.map((sample, index) => (
                  <Chip
                    key={index}
                    label={`Use sample ${index + 1}`}
                    onClick={() => onUseSample(sample.input)}
                    sx={{ bgcolor: "rgba(255,255,255,0.06)", color: colors.text, fontWeight: 600 }}
                  />
                ))}
              </Stack>
            )}
          </Stack>
        )}

        {tab === "output" && (
          <Stack spacing={1}>
            {run?.status === "running" && <Typography sx={{ color: colors.textSecondary }}>Running your code...</Typography>}
            {run?.status === "error" && <Typography sx={{ color: colors.danger }}>{run.message}</Typography>}
            {result && (
              <Typography sx={{ color: result.statusId === 3 ? colors.success : colors.danger, fontWeight: 700 }}>
                {result.status}
                {result.time != null && (
                  <Box component="span" sx={{ color: colors.textMuted, fontWeight: 500 }}>
                    {" "}
                    - {Number(result.time).toFixed(2)} s{result.memory ? `, ${Math.round(result.memory / 1024)} MB` : ""}
                  </Box>
                )}
              </Typography>
            )}
            <Pre empty={run ? "(no output)" : "Run your code to see its output here."}>{result?.stdout}</Pre>
          </Stack>
        )}

        {tab === "errors" && (
          <Pre tone="error" empty="No errors. Compiler messages and runtime errors appear here.">
            {errorText}
          </Pre>
        )}

        {tab === "tests" && (
          <Stack spacing={1.25}>
            {!judge && (
              <Typography sx={{ color: colors.textSecondary }}>
                Submit to run your code against every test case, including hidden ones.
              </Typography>
            )}
            {judge && !judge.judged && <Typography sx={{ color: colors.warning }}>{judge.message}</Typography>}
            {judge?.judged && (
              <Typography sx={{ fontWeight: 700, fontSize: "1.15rem", color: judge.verdict === "Accepted" ? colors.success : colors.danger }}>
                {judge.verdict}: {judge.passedCount} of {judge.totalCount} tests passed
              </Typography>
            )}
            {judge?.results?.map((test) => (
              <TestRow key={test.index} test={test} />
            ))}
          </Stack>
        )}
      </Box>
    </Box>
  );
}

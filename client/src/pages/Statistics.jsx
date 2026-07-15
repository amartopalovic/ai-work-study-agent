import { useEffect, useState } from "react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Sparkles, Trophy, Lock } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import ChartCard from "../components/ChartCard.jsx";
import { Button, LoadingSpinner } from "../components/ui.jsx";
import { getMonthly, getHabitChart, getAchievements } from "../api/statsApi.js";
import { getWeeklyReport } from "../api/aiApi.js";
import { formatDuration } from "../utils/formatDuration.js";
import { SERIES, CHART, tooltipStyle } from "../utils/chartTheme.js";

export default function Statistics() {
  const [monthly, setMonthly] = useState([]);
  const [habitChart, setHabitChart] = useState([]);
  const [achievements, setAchievements] = useState(null);
  const [report, setReport] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMonthly(), getHabitChart(), getAchievements()])
      .then(([m, h, a]) => {
        setMonthly(m.monthly);
        setHabitChart(h.habitChart);
        setAchievements(a);
      })
      .finally(() => setLoading(false));
  }, []);

  async function loadReport() {
    setReportBusy(true);
    try {
      const data = await getWeeklyReport();
      setReport(data.report);
    } catch {
      setReport("Could not generate the report. Check that the server is running.");
    } finally {
      setReportBusy(false);
    }
  }

  if (loading) return <LoadingSpinner className="mt-20" />;

  return (
    <div>
      <Navbar title="Statistics" subtitle={`Total logged: ${achievements.totalHours}h · Streak: ${achievements.currentStreak} days`} />
      <div className="space-y-4 p-6">
        <div className="rounded-xl border border-edge bg-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">AI weekly report</h3>
              <p className="text-xs text-muted">A summary of your week with a recommendation</p>
            </div>
            <Button onClick={loadReport} disabled={reportBusy}>
              <span className="flex items-center gap-1.5">
                <Sparkles size={14} /> {reportBusy ? "Writing..." : "Generate report"}
              </span>
            </Button>
          </div>
          {report && (
            <p className="whitespace-pre-wrap rounded-lg bg-card2 p-3 text-sm text-muted">{report}</p>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Monthly progress" subtitle="Total time per week, last 4 weeks">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthly}>
                <CartesianGrid stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="label" stroke={CHART.axis} tick={{ fill: CHART.muted, fontSize: 12 }} tickLine={false} />
                <YAxis stroke={CHART.axis} tick={{ fill: CHART.muted, fontSize: 12 }} tickLine={false}
                  tickFormatter={(v) => `${Math.round(v / 60)}h`} width={36} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatDuration(v)}
                  cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Bar dataKey="totalMinutes" name="Time" fill={SERIES[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Habit completion" subtitle="Habits completed per day, last 14 days">
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={habitChart}>
                <CartesianGrid stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="day" stroke={CHART.axis} tick={{ fill: CHART.muted, fontSize: 11 }} tickLine={false} />
                <YAxis allowDecimals={false} stroke={CHART.axis} tick={{ fill: CHART.muted, fontSize: 12 }}
                  tickLine={false} width={28} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="completed" name="Completed" stroke={SERIES[1]} strokeWidth={2}
                  dot={{ r: 3, fill: SERIES[1] }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="rounded-xl border border-edge bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold">Achievements</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {achievements.achievements.map((a) => (
              <div
                key={a.id}
                className={`rounded-lg border p-3 text-center ${
                  a.earned ? "border-amber-500/30 bg-amber-500/10" : "border-edge bg-card2 opacity-60"
                }`}
              >
                {a.earned ? (
                  <Trophy size={18} className="mx-auto mb-1 text-amber-400" />
                ) : (
                  <Lock size={18} className="mx-auto mb-1 text-muted" />
                )}
                <p className="text-xs font-semibold">{a.name}</p>
                <p className="text-[11px] text-muted">{a.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

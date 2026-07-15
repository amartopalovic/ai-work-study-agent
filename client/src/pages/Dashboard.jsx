import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Clock, CalendarDays, Flame, StickyNote, CheckCircle2, Trophy } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import StatCard from "../components/StatCard.jsx";
import ChartCard from "../components/ChartCard.jsx";
import { LoadingSpinner } from "../components/ui.jsx";
import { getDashboard, getWeekly, getTopics } from "../api/statsApi.js";
import { formatDuration } from "../utils/formatDuration.js";
import { SERIES, CHART, tooltipStyle } from "../utils/chartTheme.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [topics, setTopics] = useState([]);
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboard(), getWeekly(), getTopics()])
      .then(([d, w, t]) => {
        setData(d.dashboard);
        setWeekly(w.weekly);
        setTopics(t.topics.slice(0, 6));
        setSuggestion(t.suggestion);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="mt-20" />;

  const fmtTip = (v) => formatDuration(v);

  return (
    <div>
      <Navbar title={`Welcome back, ${user?.name?.split(" ")[0]}`} subtitle="Here's your progress overview" />
      <div className="space-y-4 p-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <StatCard label="Today" value={formatDuration(data.todayMinutes)} icon={Clock}
            sub={`Study ${formatDuration(data.todayStudyMinutes)} · Work ${formatDuration(data.todayWorkMinutes)}`} />
          <StatCard label="This Week" value={formatDuration(data.weekMinutes)} icon={CalendarDays} />
          <StatCard label="This Month" value={formatDuration(data.monthMinutes)} icon={Trophy}
            sub={`Top topic: ${data.topTopic}`} />
          <StatCard label="Streak" value={`${data.currentStreak} days`} icon={Flame} />
          <StatCard label="Notes" value={data.notesCount} icon={StickyNote} />
          <StatCard label="Habits Today" value={`${data.completedHabits}/${data.totalHabits}`} icon={CheckCircle2} />
        </div>

        {suggestion && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
            <span className="font-medium">Suggestion: </span>
            {suggestion}
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="This week" subtitle="Study vs work time per day">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={weekly} barGap={2}>
                <CartesianGrid stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="day" stroke={CHART.axis} tick={{ fill: CHART.muted, fontSize: 12 }} tickLine={false} />
                <YAxis stroke={CHART.axis} tick={{ fill: CHART.muted, fontSize: 12 }} tickLine={false}
                  tickFormatter={(v) => `${Math.round(v / 60)}h`} width={36} />
                <Tooltip contentStyle={tooltipStyle} formatter={fmtTip} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="studyMinutes" name="Study" stackId="a" fill={SERIES[0]} radius={[0, 0, 0, 0]} />
                <Bar dataKey="workMinutes" name="Work" stackId="a" fill={SERIES[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Topic distribution" subtitle="Time per topic this month">
            {topics.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted">Log some time to see your topics.</p>
            ) : (
              <div className="space-y-2 py-2">
                {topics.map((t, i) => {
                  const max = topics[0].minutes || 1;
                  return (
                    <div key={t.topic} className="flex items-center gap-3">
                      <span className="w-24 shrink-0 truncate text-xs text-muted">{t.topic}</span>
                      <div className="h-5 flex-1 overflow-hidden rounded bg-card2">
                        <div
                          className="h-full rounded"
                          style={{ width: `${(t.minutes / max) * 100}%`, backgroundColor: SERIES[i % SERIES.length] }}
                        />
                      </div>
                      <span className="w-16 shrink-0 text-right text-xs">{formatDuration(t.minutes)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </ChartCard>
        </div>
      </div>
    </div>
  );
}

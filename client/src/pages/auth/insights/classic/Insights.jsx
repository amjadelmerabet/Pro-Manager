import { useEffect, useMemo, useState } from "react";
import {
  ArcElement,
  BarElement,
  LineElement,
  PointElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line, Pie } from "react-chartjs-2";
import AuthHeader from "../../components/AuthHeader";
import getProjectsByOwnerAPI from "../../../../api/projects/getProjectsByOwnerAPI";
import getTasksByAssignedToAPI from "../../../../api/tasks/getTasksByAssignedToAPI";
import "./Insights.css";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
);

const chartValuePlugin = {
  id: "chartValues",
  afterDatasetsDraw(chart) {
    const chartType = chart.config.type;
    const context = chart.ctx;
    context.save();
    context.font = '500 11px "Poppins", sans-serif';
    context.textAlign = "center";
    context.textBaseline = "middle";

    chart.data.datasets.forEach((dataset, datasetIndex) => {
      const meta = chart.getDatasetMeta(datasetIndex);
      meta.data.forEach((element, index) => {
        const value = dataset.data[index];
        if (!value) return;

        if (chartType === "pie" || chartType === "doughnut") {
          const position = element.tooltipPosition();
          context.fillStyle = "#fff";
          context.fillText(String(value), position.x, position.y);
        } else {
          const position = element.tooltipPosition();
          const chartValueColor =
            chart.options.plugins?.chartValues?.color;
          context.fillStyle = chartValueColor || "#42545a";
          context.textBaseline = "bottom";
          const labelY = Math.max(
            chart.chartArea.top + 12,
            position.y - 8,
          );
          context.fillText(String(value), position.x, labelY);
          context.textBaseline = "middle";
        }
      });
    });

    context.restore();
  },
};

ChartJS.register(chartValuePlugin);

const stateLabels = ["Not started", "In progress", "Completed"];
const taskStateLabels = ["To do", "Doing", "Done"];
const priorityLabels = ["High", "Medium", "Low"];
const stateColors = ["#f52d50", "#ff7d50", "#2dc878"];
const priorityColors = ["#f52d50", "#ffa041", "#2da0e1"];

export default function Insights({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone,
}) {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [taskPieBy, setTaskPieBy] = useState("state");
  const [projectPieType, setProjectPieType] = useState("pie");
  const [taskPieType, setTaskPieType] = useState("pie");
  const [projectBarBy, setProjectBarBy] = useState("total");
  const [taskBarBy, setTaskBarBy] = useState("total");
  const [projectBarPeriod, setProjectBarPeriod] = useState("date");
  const [taskBarPeriod, setTaskBarPeriod] = useState("date");
  const [projectBarType, setProjectBarType] = useState("column");
  const [taskBarType, setTaskBarType] = useState("column");
  const [projectUpdateBy, setProjectUpdateBy] = useState("total");
  const [taskUpdateBy, setTaskUpdateBy] = useState("total");
  const [projectUpdatePeriod, setProjectUpdatePeriod] = useState("date");
  const [taskUpdatePeriod, setTaskUpdatePeriod] = useState("date");
  const [projectUpdateType, setProjectUpdateType] = useState("column");
  const [taskUpdateType, setTaskUpdateType] = useState("column");
  const [theme, setTheme] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");

  const { token, workspaceId } = JSON.parse(
    sessionStorage.getItem("authUser"),
  );

  useEffect(() => {
    const loadTheme = async () => {
      const userTheme = await cookieStore.get(`userTheme-${userId}`);
      if (userTheme) setTheme(userTheme.value);
    };
    loadTheme();
  }, [userId]);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setLoading(true);
      const [projectResponse, taskResponse] = await Promise.all([
        getProjectsByOwnerAPI(userId, workspaceId, token),
        getTasksByAssignedToAPI(userId, workspaceId, token),
      ]);
      if (!active) return;
      setProjects(Array.isArray(projectResponse?.result) ? projectResponse.result : []);
      setTasks(Array.isArray(taskResponse?.result) ? taskResponse.result : []);
      setLoading(false);
    };
    loadData();
    return () => {
      active = false;
    };
  }, [userId, workspaceId, token]);

  const countBy = (items, field) => {
    const counts = [0, 0, 0];
    items.forEach((item) => {
      const value = Number(item[field]);
      if (value >= 1 && value <= 3) counts[value - 1]++;
    });
    return counts;
  };

  const projectStateCounts = useMemo(
    () => countBy(projects, "state"),
    [projects],
  );
  const taskStateCounts = useMemo(() => countBy(tasks, "state"), [tasks]);
  const taskPriorityCounts = useMemo(
    () => countBy(tasks, "priority"),
    [tasks],
  );
  const projectArchivedCount = projects.filter(
    (project) => project.active === false,
  ).length;
  const taskArchivedCount = tasks.filter((task) => task.active === false).length;
  const totalRecords = projects.length + tasks.length;
  const archivedCount = projectArchivedCount + taskArchivedCount;
  const toPercent = (count, total) =>
    total > 0 ? Math.round((count / total) * 100) : 0;
  const overviewStats = [
    {
      label: "Projects",
      value: projects.length,
      detail: `${toPercent(projectStateCounts[2], projects.length)}% completed`,
      tone: "blue",
    },
    {
      label: "Tasks",
      value: tasks.length,
      detail: `${toPercent(taskStateCounts[2], tasks.length)}% completed`,
      tone: "teal",
    },
    {
      label: "In progress",
      value: projectStateCounts[1] + taskStateCounts[1],
      detail: `${toPercent(
        projectStateCounts[1] + taskStateCounts[1],
        totalRecords,
      )}% of all work`,
      tone: "orange",
    },
    {
      label: "Completed",
      value: projectStateCounts[2] + taskStateCounts[2],
      detail: `${toPercent(
        projectStateCounts[2] + taskStateCounts[2],
        totalRecords,
      )}% of all work`,
      tone: "green",
    },
    {
      label: "Archived",
      value: archivedCount,
      detail: `${toPercent(archivedCount, totalRecords)}% of all work`,
      tone: "archived",
    },
  ];

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      chartValues: {
        color: theme === "dark" ? "#fff" : "#42545a",
      },
      legend: {
        position: "right",
        align: "center",
        labels: {
          color: theme === "dark" ? "#ddd" : "#42545a",
          padding: 16,
          callback: (legendItem, legendData) => {
            const values = legendData.datasets[0]?.data || [];
            const total = values.reduce(
              (sum, value) => sum + Number(value || 0),
              0,
            );
            const value = Number(values[legendItem.index] || 0);
            const percentage =
              total > 0 ? `${Math.round((value / total) * 100)}%` : "0%";
            return `${legendItem.text}: ${value} (${percentage})`;
          },
        },
      },
    },
  };

  const projectPieData = {
    labels: stateLabels,
    datasets: [
      {
        data: projectStateCounts,
        backgroundColor: stateColors,
        borderColor: theme === "dark" ? "#232323" : "#fff",
        borderWidth: 3,
      },
    ],
  };

  const taskPieData =
    taskPieBy === "priority"
      ? {
          labels: priorityLabels,
          datasets: [
            {
              data: taskPriorityCounts,
              backgroundColor: priorityColors,
              borderColor: theme === "dark" ? "#232323" : "#fff",
              borderWidth: 3,
            },
          ],
        }
      : {
          labels: taskStateLabels,
          datasets: [
            {
              data: taskStateCounts,
              backgroundColor: stateColors,
              borderColor: theme === "dark" ? "#232323" : "#fff",
              borderWidth: 3,
            },
          ],
        };

  const makeBarData = (items, groupBy, period, recordType, dateField = "created") => {
    const monthMap = new Map();
    items.forEach((item) => {
      const date =
        dateField === "updated"
          ? new Date(item.updated_on || item.updatedOn || item.updated_at)
          : new Date(item.created_on || item.createdOn || item.created_at);
      if (Number.isNaN(date.getTime())) return;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const key =
        period === "date"
          ? `${year}-${month}-${day}`
          : period === "year"
            ? `${year}`
            : `${year}-${month}`;
      if (!monthMap.has(key)) monthMap.set(key, {});
      const row = monthMap.get(key);
      if (groupBy === "total") {
        row.total = (row.total || 0) + 1;
      } else {
        const value = Number(item[groupBy]);
        if (value >= 1 && value <= 3) {
          row[value] = (row[value] || 0) + 1;
        }
      }
    });

    const labels = [...monthMap.keys()].sort();
    const labelText = labels.map((key) => {
      if (period === "year") {
        return key;
      }
      if (period === "date") {
        const [year, month, day] = key.split("-");
        return new Date(
          Number(year),
          Number(month) - 1,
          Number(day),
        ).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      }
      const [year, month] = key.split("-");
      return new Date(Number(year), Number(month) - 1).toLocaleDateString(
        undefined,
        { month: "short", year: "numeric" },
      );
    });

    if (groupBy === "total") {
      return {
        labels: labelText,
        datasets: [
          {
            label: dateField === "updated" ? "Updated" : "Created",
            data: labels.map((key) => monthMap.get(key).total || 0),
            backgroundColor: "#0077b6",
            borderRadius: 4,
            borderColor: "#0077b6",
            borderWidth: 2,
            pointRadius: 3,
            tension: 0.25,
            fill: false,
          },
        ],
      };
    }

    const colors =
      groupBy === "priority"
        ? priorityColors
        : stateColors;
    const names =
      groupBy === "priority"
        ? priorityLabels
        : recordType === "task"
          ? taskStateLabels
          : stateLabels;

    return {
      labels: labelText,
      datasets: [1, 2, 3].map((value) => ({
        label: names[value - 1],
        data: labels.map((key) => Number(monthMap.get(key)?.[value] || 0)),
        backgroundColor: colors[value - 1],
        borderRadius: 4,
        borderColor: colors[value - 1],
        borderWidth: 2,
        pointRadius: 4,
        pointBackgroundColor: colors[value - 1],
        pointBorderColor: colors[value - 1],
        pointBorderWidth: 2,
        pointHoverRadius: 6,
        showLine: true,
        spanGaps: true,
        hidden: false,
        tension: 0.25,
        fill: false,
      })),
    };
  };

  const projectBarData = useMemo(
    () => makeBarData(projects, projectBarBy, projectBarPeriod, "project"),
    [projects, projectBarBy, projectBarPeriod],
  );
  const taskBarData = useMemo(
    () => makeBarData(tasks, taskBarBy, taskBarPeriod, "task"),
    [tasks, taskBarBy, taskBarPeriod],
  );
  const projectUpdateData = useMemo(
    () => makeBarData(projects, projectUpdateBy, projectUpdatePeriod, "project", "updated"),
    [projects, projectUpdateBy, projectUpdatePeriod],
  );
  const taskUpdateData = useMemo(
    () => makeBarData(tasks, taskUpdateBy, taskUpdatePeriod, "task", "updated"),
    [tasks, taskUpdateBy, taskUpdatePeriod],
  );

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      chartValues: {
        color: theme === "dark" ? "#fff" : "#42545a",
      },
      legend: {
        display: true,
        position: "right",
        align: "center",
        labels: {
          color: theme === "dark" ? "#ddd" : "#42545a",
          padding: 16,
          callback: (legendItem, legendData) => {
            const dataset = legendData.datasets[legendItem.datasetIndex];
            const datasetTotal = dataset?.data.reduce(
              (sum, value) => sum + Number(value || 0),
              0,
            ) || 0;
            const grandTotal = legendData.datasets.reduce(
              (sum, item) =>
                sum +
                item.data.reduce(
                  (itemSum, value) => itemSum + Number(value || 0),
                  0,
                ),
              0,
            );
            const percentage =
              grandTotal > 0
                ? `${Math.round((datasetTotal / grandTotal) * 100)}%`
                : "0%";
            return `${legendItem.text}: ${datasetTotal} (${percentage})`;
          },
        },
      },
    },
    scales: {
      x: {
        stacked: false,
        offset: true,
        ticks: { color: theme === "dark" ? "#bbb" : "#66777d" },
        grid: { display: false },
      },
      y: {
        stacked: false,
        beginAtZero: true,
        grace: "15%",
        ticks: {
          precision: 0,
          color: theme === "dark" ? "#bbb" : "#66777d",
        },
        grid: { color: theme === "dark" ? "#353535" : "#edf1f1" },
      },
    },
  };

  const taskBarOptions = {
    ...barOptions,
    scales: {
      ...barOptions.scales,
      x: {
        ...barOptions.scales.x,
        stacked: false,
        offset: true,
      },
      y: { ...barOptions.scales.y, stacked: false },
    },
  };

  const projectLineOptions = {
    ...barOptions,
    scales: {
      ...barOptions.scales,
      x: {
        ...barOptions.scales.x,
        offset: projectBarData.labels.length === 1,
      },
    },
  };

  const taskLineOptions = {
    ...taskBarOptions,
    scales: {
      ...taskBarOptions.scales,
      x: {
        ...taskBarOptions.scales.x,
        offset: taskBarData.labels.length === 1,
      },
    },
  };

  const projectUpdateLineOptions = {
    ...barOptions,
    scales: {
      ...barOptions.scales,
      x: {
        ...barOptions.scales.x,
        offset: projectUpdateData.labels.length === 1,
      },
    },
  };

  const taskUpdateLineOptions = {
    ...taskBarOptions,
    scales: {
      ...taskBarOptions.scales,
      x: {
        ...taskBarOptions.scales.x,
        offset: taskUpdateData.labels.length === 1,
      },
    },
  };

  return (
    <div
      className={
        "insights-page" +
        (theme === "light" || theme === "" ? " light" : " dark")
      }
    >
      <div
        className={
          "auth-header-container" +
          (theme === "light" || theme === "" ? " light" : " dark")
        }
      >
        <AuthHeader
          user={user}
          setAuthentication={setAuthentication}
          globalSearch={globalSearch}
          setGlobalSearch={setGlobalSearch}
          theme={theme}
          tokenValidated={true}
          setTokenValidated={() => {}}
          setPreviewModernUI={setPreviewModernUI}
          setCheckingNewUserDone={setCheckingNewUserDone}
        />
      </div>
      <main className="container insights-container">
        <header className="insights-title">
          <div>
            <span className="insights-eyebrow poppins-semibold">
              Workspace overview
            </span>
            <h1 className="poppins-bold">Insights</h1>
            <p className="poppins-regular">
              Track project and task activity across your workspace.
            </p>
          </div>
        </header>

        {loading ? (
          <div className="insights-loading poppins-medium">Loading insights...</div>
        ) : (
          <>
            <section className="insights-overview" aria-label="Workspace summary">
              {overviewStats.map((stat) => (
                <article
                  className={`overview-card ${stat.tone}`}
                  key={stat.label}
                >
                  <span className="overview-label poppins-medium">{stat.label}</span>
                  <strong className="overview-value poppins-bold">{stat.value}</strong>
                  <span className="overview-detail poppins-regular">{stat.detail}</span>
                </article>
              ))}
            </section>
            <section className="insights-section">
              <div className="insights-section-heading">
                <h2 className="poppins-semibold">Status overview</h2>
                <span className="poppins-regular">A snapshot of current work</span>
              </div>
              <div className="pie-grid">
                <article className="chart-card">
                  <div className="chart-card-header">
                    <div>
                      <h3 className="poppins-semibold">Projects by state</h3>
                      <span className="poppins-medium">{projects.length} total</span>
                    </div>
                    <label className="chart-control">
                      <span>Chart type</span>
                      <select
                        className="chart-select poppins-medium"
                        value={projectPieType}
                        onChange={(event) => setProjectPieType(event.target.value)}
                        aria-label="Project chart type"
                      >
                        <option value="pie">Pie</option>
                        <option value="donut">Donut</option>
                      </select>
                    </label>
                  </div>
                  <div className="pie-chart">
                    {projectPieType === "donut" ? (
                      <Doughnut data={projectPieData} options={{ ...pieOptions, cutout: "58%" }} />
                    ) : (
                      <Pie data={projectPieData} options={pieOptions} />
                    )}
                  </div>
                </article>

                <article className="chart-card">
                  <div className="chart-card-header">
                    <div>
                      <h3 className="poppins-semibold">
                        Tasks by {taskPieBy === "priority" ? "priority" : "state"}
                      </h3>
                      <span className="poppins-medium">{tasks.length} total</span>
                    </div>
                    <div className="chart-selects">
                      <label className="chart-control">
                        <span>Chart type</span>
                        <select
                          className="chart-select poppins-medium"
                          value={taskPieType}
                          onChange={(event) => setTaskPieType(event.target.value)}
                          aria-label="Task chart type"
                        >
                          <option value="pie">Pie</option>
                          <option value="donut">Donut</option>
                        </select>
                      </label>
                      <label className="chart-control">
                        <span>Group by</span>
                        <select
                          className="chart-select poppins-medium"
                          value={taskPieBy}
                          onChange={(event) => setTaskPieBy(event.target.value)}
                          aria-label="Group task pie chart"
                        >
                          <option value="state">State</option>
                          <option value="priority">Priority</option>
                        </select>
                      </label>
                    </div>
                  </div>
                  <div className="pie-chart">
                    {taskPieType === "donut" ? (
                      <Doughnut data={taskPieData} options={{ ...pieOptions, cutout: "58%" }} />
                    ) : (
                      <Pie data={taskPieData} options={pieOptions} />
                    )}
                  </div>
                </article>
              </div>
            </section>

            <section className="insights-section">
              <div className="insights-section-heading">
                <h2 className="poppins-semibold">Creation activity</h2>
                <span className="poppins-regular">See how work is being added over time</span>
              </div>
              <div className="bar-grid">
                <article className="chart-card">
                  <div className="chart-card-header">
                    <div>
                      <h3 className="poppins-semibold">Projects created over time</h3>
                      <span className="poppins-medium">
                        {projects.length} total ·{" "}
                        {projectBarPeriod === "date"
                          ? "By date"
                          : projectBarPeriod === "year"
                            ? "By year"
                            : "By month"}
                      </span>
                    </div>
                    <div className="chart-selects">
                      <label className="chart-control">
                        <span>Chart type</span>
                        <select
                          className="chart-select poppins-medium"
                          value={projectBarType}
                          onChange={(event) => setProjectBarType(event.target.value)}
                          aria-label="Project creation chart type"
                        >
                          <option value="column">Column</option>
                          <option value="line">Line</option>
                        </select>
                      </label>
                      <label className="chart-control">
                        <span>Trend by</span>
                        <select
                          className="chart-select poppins-medium"
                          value={projectBarPeriod}
                          onChange={(event) => setProjectBarPeriod(event.target.value)}
                          aria-label="Group project chart by date range"
                        >
                          <option value="date">Date</option>
                          <option value="month">Month</option>
                          <option value="year">Year</option>
                        </select>
                      </label>
                      <label className="chart-control">
                        <span>Group by</span>
                        <select
                          className="chart-select poppins-medium"
                          value={projectBarBy}
                          onChange={(event) => setProjectBarBy(event.target.value)}
                          aria-label="Group project column chart"
                        >
                          <option value="total">All projects</option>
                          <option value="state">By state</option>
                        </select>
                      </label>
                    </div>
                  </div>
                  <div className="bar-chart">
                    {projectBarType === "line" ? (
                      <Line data={projectBarData} options={projectLineOptions} />
                    ) : (
                      <Bar data={projectBarData} options={barOptions} />
                    )}
                  </div>
                </article>

                <article className="chart-card">
                  <div className="chart-card-header">
                    <div>
                      <h3 className="poppins-semibold">Tasks created over time</h3>
                      <span className="poppins-medium">
                        {tasks.length} total ·{" "}
                        {taskBarPeriod === "date"
                          ? "By date"
                          : taskBarPeriod === "year"
                            ? "By year"
                            : "By month"}
                      </span>
                    </div>
                    <div className="chart-selects">
                      <label className="chart-control">
                        <span>Chart type</span>
                        <select
                          className="chart-select poppins-medium"
                          value={taskBarType}
                          onChange={(event) => setTaskBarType(event.target.value)}
                          aria-label="Task creation chart type"
                        >
                          <option value="column">Column</option>
                          <option value="line">Line</option>
                        </select>
                      </label>
                      <label className="chart-control">
                        <span>Trend by</span>
                        <select
                          className="chart-select poppins-medium"
                          value={taskBarPeriod}
                          onChange={(event) => setTaskBarPeriod(event.target.value)}
                          aria-label="Group task chart by date range"
                        >
                          <option value="date">Date</option>
                          <option value="month">Month</option>
                          <option value="year">Year</option>
                        </select>
                      </label>
                      <label className="chart-control">
                        <span>Group by</span>
                        <select
                          className="chart-select poppins-medium"
                          value={taskBarBy}
                          onChange={(event) => setTaskBarBy(event.target.value)}
                          aria-label="Group task column chart"
                        >
                          <option value="total">All tasks</option>
                          <option value="state">By state</option>
                          <option value="priority">By priority</option>
                        </select>
                      </label>
                    </div>
                  </div>
                  <div className="bar-chart">
                    {taskBarType === "line" ? (
                      <Line data={taskBarData} options={taskLineOptions} />
                    ) : (
                      <Bar data={taskBarData} options={taskBarOptions} />
                    )}
                  </div>
                </article>
              </div>
            </section>
            <section className="insights-section">
              <div className="insights-section-heading">
                <h2 className="poppins-semibold">Update activity</h2>
                <span className="poppins-regular">Follow changes to projects and tasks</span>
              </div>
              <div className="bar-grid">
                <article className="chart-card">
                  <div className="chart-card-header">
                    <div>
                      <h3 className="poppins-semibold">Projects updated over time</h3>
                      <span className="poppins-medium">
                        {projects.length} total ·{" "}
                        {projectUpdatePeriod === "date" ? "By date" : projectUpdatePeriod === "year" ? "By year" : "By month"}
                      </span>
                    </div>
                    <div className="chart-selects">
                      <label className="chart-control">
                        <span>Chart type</span>
                        <select className="chart-select poppins-medium" value={projectUpdateType} onChange={(event) => setProjectUpdateType(event.target.value)}>
                          <option value="column">Column</option><option value="line">Line</option>
                        </select>
                      </label>
                      <label className="chart-control">
                        <span>Trend by</span>
                        <select className="chart-select poppins-medium" value={projectUpdatePeriod} onChange={(event) => setProjectUpdatePeriod(event.target.value)}>
                          <option value="date">Date</option><option value="month">Month</option><option value="year">Year</option>
                        </select>
                      </label>
                      <label className="chart-control">
                        <span>Group by</span>
                        <select className="chart-select poppins-medium" value={projectUpdateBy} onChange={(event) => setProjectUpdateBy(event.target.value)}>
                          <option value="total">All projects</option><option value="state">By state</option>
                        </select>
                      </label>
                    </div>
                  </div>
                  <div className="bar-chart">
                    {projectUpdateType === "line" ? (
                      <Line data={projectUpdateData} options={projectUpdateLineOptions} />
                    ) : (
                      <Bar data={projectUpdateData} options={barOptions} />
                    )}
                  </div>
                </article>
                <article className="chart-card">
                  <div className="chart-card-header">
                    <div>
                      <h3 className="poppins-semibold">Tasks updated over time</h3>
                      <span className="poppins-medium">
                        {tasks.length} total ·{" "}
                        {taskUpdatePeriod === "date" ? "By date" : taskUpdatePeriod === "year" ? "By year" : "By month"}
                      </span>
                    </div>
                    <div className="chart-selects">
                      <label className="chart-control">
                        <span>Chart type</span>
                        <select className="chart-select poppins-medium" value={taskUpdateType} onChange={(event) => setTaskUpdateType(event.target.value)}>
                          <option value="column">Column</option><option value="line">Line</option>
                        </select>
                      </label>
                      <label className="chart-control">
                        <span>Trend by</span>
                        <select className="chart-select poppins-medium" value={taskUpdatePeriod} onChange={(event) => setTaskUpdatePeriod(event.target.value)}>
                          <option value="date">Date</option><option value="month">Month</option><option value="year">Year</option>
                        </select>
                      </label>
                      <label className="chart-control">
                        <span>Group by</span>
                        <select className="chart-select poppins-medium" value={taskUpdateBy} onChange={(event) => setTaskUpdateBy(event.target.value)}>
                          <option value="total">All tasks</option><option value="state">By state</option><option value="priority">By priority</option>
                        </select>
                      </label>
                    </div>
                  </div>
                  <div className="bar-chart">
                    {taskUpdateType === "line" ? (
                      <Line data={taskUpdateData} options={taskUpdateLineOptions} />
                    ) : (
                      <Bar data={taskUpdateData} options={taskBarOptions} />
                    )}
                  </div>
                </article>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

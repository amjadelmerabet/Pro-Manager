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
import {
  FiArchive,
  FiCheckCircle,
  FiCheckSquare,
  FiLayers,
  FiPieChart,
  FiRefreshCw,
  FiTrendingUp,
} from "react-icons/fi";
import SideMenu from "../../dashboard/modern/components/SideMenu";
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
          const chartValueColor = chart.options.plugins?.chartValues?.color;
          context.fillStyle = chartValueColor || "#596378";
          context.textBaseline = "bottom";
          const labelY = Math.max(chart.chartArea.top + 12, position.y - 8);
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

const stateColors = ["#e05c70", "#e6a23c", "#2ab084"];
const priorityColors = ["#e05c70", "#e6a23c", "#4ba3d4"];
const primarySeriesColor = "#6259db";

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
  const [theme, setTheme] = useState(
    () => sessionStorage.getItem(`userTheme-${userId}`) || "",
  );

  const { token, workspaceId } = JSON.parse(sessionStorage.getItem("authUser"));

  useEffect(() => {
    const loadTheme = async () => {
      const userTheme = await cookieStore.get(`userTheme-${userId}`);
      if (userTheme) {
        setTheme(userTheme.value);
        sessionStorage.setItem(`userTheme-${userId}`, userTheme.value);
      }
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
      setProjects(
        Array.isArray(projectResponse?.result) ? projectResponse.result : [],
      );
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

  const completedProjectsCount = projectStateCounts[2];
  const doneTasksCount = taskStateCounts[2];
  const archivedProjectsCount = useMemo(
    () => projects.filter((project) => project.active === false).length,
    [projects],
  );
  const archivedTasksCount = useMemo(
    () => tasks.filter((task) => task.active === false).length,
    [tasks],
  );
  const projectsCompletionPct =
    projects.length > 0
      ? Math.round((completedProjectsCount / projects.length) * 100)
      : 0;
  const tasksCompletionPct =
    tasks.length > 0 ? Math.round((doneTasksCount / tasks.length) * 100) : 0;
  const projectsArchivedPct =
    projects.length > 0
      ? Math.round((archivedProjectsCount / projects.length) * 100)
      : 0;
  const tasksArchivedPct =
    tasks.length > 0
      ? Math.round((archivedTasksCount / tasks.length) * 100)
      : 0;

  const isDark = theme === "dark";
  const sliceBorderColor = isDark ? "#182235" : "#fff";
  const labelTextColor = isDark ? "#cbd5e1" : "#596378";
  const tickColor = isDark ? "#94a3b8" : "#778197";
  const gridColor = isDark ? "rgba(148, 163, 184, 0.14)" : "#edf0f5";

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      chartValues: {
        color: isDark ? "#f8fafc" : "#596378",
      },
      legend: {
        position: "right",
        align: "center",
        labels: {
          color: labelTextColor,
          font: { family: "Poppins", size: 11 },
          padding: 14,
          boxWidth: 12,
          boxHeight: 12,
          usePointStyle: true,
          pointStyle: "circle",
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
      tooltip: {
        titleFont: { family: "Poppins" },
        bodyFont: { family: "Poppins" },
        padding: 10,
        cornerRadius: 8,
      },
    },
  };

  const projectPieData = {
    labels: stateLabels,
    datasets: [
      {
        data: projectStateCounts,
        backgroundColor: stateColors,
        borderColor: sliceBorderColor,
        borderWidth: 2,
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
              borderColor: sliceBorderColor,
              borderWidth: 2,
            },
          ],
        }
      : {
          labels: taskStateLabels,
          datasets: [
            {
              data: taskStateCounts,
              backgroundColor: stateColors,
              borderColor: sliceBorderColor,
              borderWidth: 2,
            },
          ],
        };

  const makeBarData = (
    items,
    groupBy,
    period,
    recordType,
    dateField = "created",
  ) => {
    const periodMap = new Map();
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
      if (!periodMap.has(key)) periodMap.set(key, {});
      const row = periodMap.get(key);
      if (groupBy === "total") {
        row.total = (row.total || 0) + 1;
      } else {
        const value = Number(item[groupBy]);
        if (value >= 1 && value <= 3) {
          row[value] = (row[value] || 0) + 1;
        }
      }
    });

    const keys = [...periodMap.keys()].sort();
    const labels = keys.map((key) => {
      if (period === "year") return key;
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
        labels,
        datasets: [
          {
            label: dateField === "updated" ? "Updated" : "Created",
            data: keys.map((key) => periodMap.get(key).total || 0),
            backgroundColor: primarySeriesColor,
            borderRadius: 6,
            borderColor: primarySeriesColor,
            borderWidth: 2,
            pointRadius: 3.5,
            pointHoverRadius: 5.5,
            tension: 0.25,
            fill: false,
          },
        ],
      };
    }

    const colors = groupBy === "priority" ? priorityColors : stateColors;
    const names =
      groupBy === "priority"
        ? priorityLabels
        : recordType === "task"
          ? taskStateLabels
          : stateLabels;
    return {
      labels,
      datasets: [1, 2, 3].map((value) => ({
        label: names[value - 1],
        data: keys.map((key) => Number(periodMap.get(key)?.[value] || 0)),
        backgroundColor: colors[value - 1],
        borderRadius: 6,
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
    () =>
      makeBarData(
        projects,
        projectUpdateBy,
        projectUpdatePeriod,
        "project",
        "updated",
      ),
    [projects, projectUpdateBy, projectUpdatePeriod],
  );
  const taskUpdateData = useMemo(
    () =>
      makeBarData(tasks, taskUpdateBy, taskUpdatePeriod, "task", "updated"),
    [tasks, taskUpdateBy, taskUpdatePeriod],
  );

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      chartValues: {
        color: isDark ? "#f8fafc" : "#596378",
      },
      legend: {
        position: "right",
        align: "center",
        labels: {
          color: labelTextColor,
          font: { family: "Poppins", size: 11 },
          padding: 12,
          boxWidth: 12,
          boxHeight: 12,
          usePointStyle: true,
          pointStyle: "circle",
          callback: (legendItem, legendData) => {
            const dataset = legendData.datasets[legendItem.datasetIndex];
            const datasetTotal =
              dataset?.data.reduce(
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
      tooltip: {
        titleFont: { family: "Poppins" },
        bodyFont: { family: "Poppins" },
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        stacked: false,
        offset: true,
        ticks: {
          color: tickColor,
          font: { family: "Poppins", size: 10 },
          maxRotation: 45,
        },
        grid: { display: false },
      },
      y: {
        stacked: false,
        beginAtZero: true,
        grace: "15%",
        ticks: {
          precision: 0,
          color: tickColor,
          font: { family: "Poppins", size: 10 },
        },
        grid: { color: gridColor },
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

  const periodLabel = (period) =>
    period === "date" ? "By date" : period === "year" ? "By year" : "By month";

  return (
    <div
      className={`insights-page-modern poppins-regular${isDark ? " dark" : ""}`}
    >
      <div className="page-container">
        <SideMenu
          user={user}
          darkMode={isDark}
          setPreviewModernUI={setPreviewModernUI}
          recentWork={[]}
          useLocalRecentWork={false}
          setAuthentication={setAuthentication}
          setCheckingNewUserDone={setCheckingNewUserDone}
          workspace={workspaceId}
        />
        <main>
          <div className="insights-shell">
            <header className="insights-header">
              <div>
                <p className="eyebrow poppins-medium">Workspace analytics</p>
                <h1 className="poppins-semibold">Insights</h1>
              </div>
              <p className="heading-note poppins-regular">
                Track status distribution and activity trends.
              </p>
            </header>

            {loading ? (
              <div className="insights-loading-wrapper">
                <div className="insights-loading poppins-regular">
                  <span className="loading-spinner" aria-hidden="true" />
                  <span>Loading insights…</span>
                </div>
              </div>
            ) : (
              <>
                <section className="insights-kpi-grid" aria-label="Summary">
                  <article className="kpi-card">
                    <span className="kpi-icon indigo" aria-hidden="true">
                      <FiLayers />
                    </span>
                    <div className="kpi-copy">
                      <span className="kpi-label poppins-medium">
                        Total projects
                      </span>
                      <strong className="kpi-value poppins-semibold">
                        {projects.length}
                      </strong>
                    </div>
                  </article>
                  <article className="kpi-card">
                    <span className="kpi-icon emerald" aria-hidden="true">
                      <FiCheckCircle />
                    </span>
                    <div className="kpi-copy">
                      <span className="kpi-label poppins-medium">
                        Completed projects
                      </span>
                      <strong className="kpi-value poppins-semibold">
                        {completedProjectsCount}
                        <span className="kpi-meta poppins-medium">
                          {projectsCompletionPct}%
                        </span>
                      </strong>
                    </div>
                  </article>
                  <article className="kpi-card">
                    <span className="kpi-icon slate" aria-hidden="true">
                      <FiArchive />
                    </span>
                    <div className="kpi-copy">
                      <span className="kpi-label poppins-medium">
                        Archived projects
                      </span>
                      <strong className="kpi-value poppins-semibold">
                        {archivedProjectsCount}
                        <span className="kpi-meta slate poppins-medium">
                          {projectsArchivedPct}%
                        </span>
                      </strong>
                    </div>
                  </article>
                  <article className="kpi-card">
                    <span className="kpi-icon indigo" aria-hidden="true">
                      <FiCheckSquare />
                    </span>
                    <div className="kpi-copy">
                      <span className="kpi-label poppins-medium">
                        Total tasks
                      </span>
                      <strong className="kpi-value poppins-semibold">
                        {tasks.length}
                      </strong>
                    </div>
                  </article>
                  <article className="kpi-card">
                    <span className="kpi-icon emerald" aria-hidden="true">
                      <FiCheckCircle />
                    </span>
                    <div className="kpi-copy">
                      <span className="kpi-label poppins-medium">
                        Done tasks
                      </span>
                      <strong className="kpi-value poppins-semibold">
                        {doneTasksCount}
                        <span className="kpi-meta poppins-medium">
                          {tasksCompletionPct}%
                        </span>
                      </strong>
                    </div>
                  </article>
                  <article className="kpi-card">
                    <span className="kpi-icon slate" aria-hidden="true">
                      <FiArchive />
                    </span>
                    <div className="kpi-copy">
                      <span className="kpi-label poppins-medium">
                        Archived tasks
                      </span>
                      <strong className="kpi-value poppins-semibold">
                        {archivedTasksCount}
                        <span className="kpi-meta slate poppins-medium">
                          {tasksArchivedPct}%
                        </span>
                      </strong>
                    </div>
                  </article>
                </section>

                <section className="insights-section">
                  <div className="section-heading">
                    <div className="section-title-group">
                      <span className="section-icon" aria-hidden="true">
                        <FiPieChart />
                      </span>
                      <h2 className="poppins-semibold">Status overview</h2>
                    </div>
                    <span className="section-note poppins-medium">
                      Current distribution
                    </span>
                  </div>
                  <div className="pie-grid">
                    <article className="chart-card">
                      <div className="chart-card-header">
                        <div>
                          <h3 className="poppins-semibold">
                            Projects by state
                          </h3>
                          <span className="chart-subtitle poppins-regular">
                            {projects.length} total
                          </span>
                        </div>
                        <label className="chart-control">
                          <span>Chart type</span>
                          <select
                            className="chart-select poppins-medium"
                            value={projectPieType}
                            onChange={(event) =>
                              setProjectPieType(event.target.value)
                            }
                            aria-label="Project chart type"
                          >
                            <option value="pie">Pie</option>
                            <option value="donut">Donut</option>
                          </select>
                        </label>
                      </div>
                      <div className="pie-chart">
                        {projectPieType === "donut" ? (
                          <Doughnut
                            data={projectPieData}
                            options={{ ...pieOptions, cutout: "58%" }}
                          />
                        ) : (
                          <Pie data={projectPieData} options={pieOptions} />
                        )}
                      </div>
                    </article>

                    <article className="chart-card">
                      <div className="chart-card-header">
                        <div>
                          <h3 className="poppins-semibold">
                            Tasks by{" "}
                            {taskPieBy === "priority" ? "priority" : "state"}
                          </h3>
                          <span className="chart-subtitle poppins-regular">
                            {tasks.length} total
                          </span>
                        </div>
                        <div className="chart-selects">
                          <label className="chart-control">
                            <span>Chart type</span>
                            <select
                              className="chart-select poppins-medium"
                              value={taskPieType}
                              onChange={(event) =>
                                setTaskPieType(event.target.value)
                              }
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
                              onChange={(event) =>
                                setTaskPieBy(event.target.value)
                              }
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
                          <Doughnut
                            data={taskPieData}
                            options={{ ...pieOptions, cutout: "58%" }}
                          />
                        ) : (
                          <Pie data={taskPieData} options={pieOptions} />
                        )}
                      </div>
                    </article>
                  </div>
                </section>

                <section className="insights-section">
                  <div className="section-heading">
                    <div className="section-title-group">
                      <span className="section-icon" aria-hidden="true">
                        <FiTrendingUp />
                      </span>
                      <h2 className="poppins-semibold">Creation activity</h2>
                    </div>
                    <span className="section-note poppins-medium">
                      Created over time
                    </span>
                  </div>
                  <div className="bar-grid">
                    <article className="chart-card">
                      <div className="chart-card-header">
                        <div>
                          <h3 className="poppins-semibold">
                            Projects created over time
                          </h3>
                          <span className="chart-subtitle poppins-regular">
                            {projects.length} total ·{" "}
                            {periodLabel(projectBarPeriod)}
                          </span>
                        </div>
                        <div className="chart-selects">
                          <label className="chart-control">
                            <span>Chart type</span>
                            <select
                              className="chart-select poppins-medium"
                              value={projectBarType}
                              onChange={(event) =>
                                setProjectBarType(event.target.value)
                              }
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
                              onChange={(event) =>
                                setProjectBarPeriod(event.target.value)
                              }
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
                              onChange={(event) =>
                                setProjectBarBy(event.target.value)
                              }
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
                          <Line
                            data={projectBarData}
                            options={projectLineOptions}
                          />
                        ) : (
                          <Bar data={projectBarData} options={barOptions} />
                        )}
                      </div>
                    </article>

                    <article className="chart-card">
                      <div className="chart-card-header">
                        <div>
                          <h3 className="poppins-semibold">
                            Tasks created over time
                          </h3>
                          <span className="chart-subtitle poppins-regular">
                            {tasks.length} total · {periodLabel(taskBarPeriod)}
                          </span>
                        </div>
                        <div className="chart-selects">
                          <label className="chart-control">
                            <span>Chart type</span>
                            <select
                              className="chart-select poppins-medium"
                              value={taskBarType}
                              onChange={(event) =>
                                setTaskBarType(event.target.value)
                              }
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
                              onChange={(event) =>
                                setTaskBarPeriod(event.target.value)
                              }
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
                              onChange={(event) =>
                                setTaskBarBy(event.target.value)
                              }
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
                  <div className="section-heading">
                    <div className="section-title-group">
                      <span className="section-icon" aria-hidden="true">
                        <FiRefreshCw />
                      </span>
                      <h2 className="poppins-semibold">Update activity</h2>
                    </div>
                    <span className="section-note poppins-medium">
                      Updated over time
                    </span>
                  </div>
                  <div className="bar-grid">
                    <article className="chart-card">
                      <div className="chart-card-header">
                        <div>
                          <h3 className="poppins-semibold">
                            Projects updated over time
                          </h3>
                          <span className="chart-subtitle poppins-regular">
                            {projects.length} total ·{" "}
                            {periodLabel(projectUpdatePeriod)}
                          </span>
                        </div>
                        <div className="chart-selects">
                          <label className="chart-control">
                            <span>Chart type</span>
                            <select
                              className="chart-select poppins-medium"
                              value={projectUpdateType}
                              onChange={(event) =>
                                setProjectUpdateType(event.target.value)
                              }
                            >
                              <option value="column">Column</option>
                              <option value="line">Line</option>
                            </select>
                          </label>
                          <label className="chart-control">
                            <span>Trend by</span>
                            <select
                              className="chart-select poppins-medium"
                              value={projectUpdatePeriod}
                              onChange={(event) =>
                                setProjectUpdatePeriod(event.target.value)
                              }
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
                              value={projectUpdateBy}
                              onChange={(event) =>
                                setProjectUpdateBy(event.target.value)
                              }
                            >
                              <option value="total">All projects</option>
                              <option value="state">By state</option>
                            </select>
                          </label>
                        </div>
                      </div>
                      <div className="bar-chart">
                        {projectUpdateType === "line" ? (
                          <Line
                            data={projectUpdateData}
                            options={projectUpdateLineOptions}
                          />
                        ) : (
                          <Bar data={projectUpdateData} options={barOptions} />
                        )}
                      </div>
                    </article>

                    <article className="chart-card">
                      <div className="chart-card-header">
                        <div>
                          <h3 className="poppins-semibold">
                            Tasks updated over time
                          </h3>
                          <span className="chart-subtitle poppins-regular">
                            {tasks.length} total ·{" "}
                            {periodLabel(taskUpdatePeriod)}
                          </span>
                        </div>
                        <div className="chart-selects">
                          <label className="chart-control">
                            <span>Chart type</span>
                            <select
                              className="chart-select poppins-medium"
                              value={taskUpdateType}
                              onChange={(event) =>
                                setTaskUpdateType(event.target.value)
                              }
                            >
                              <option value="column">Column</option>
                              <option value="line">Line</option>
                            </select>
                          </label>
                          <label className="chart-control">
                            <span>Trend by</span>
                            <select
                              className="chart-select poppins-medium"
                              value={taskUpdatePeriod}
                              onChange={(event) =>
                                setTaskUpdatePeriod(event.target.value)
                              }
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
                              value={taskUpdateBy}
                              onChange={(event) =>
                                setTaskUpdateBy(event.target.value)
                              }
                            >
                              <option value="total">All tasks</option>
                              <option value="state">By state</option>
                              <option value="priority">By priority</option>
                            </select>
                          </label>
                        </div>
                      </div>
                      <div className="bar-chart">
                        {taskUpdateType === "line" ? (
                          <Line
                            data={taskUpdateData}
                            options={taskUpdateLineOptions}
                          />
                        ) : (
                          <Bar data={taskUpdateData} options={taskBarOptions} />
                        )}
                      </div>
                    </article>
                  </div>
                </section>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

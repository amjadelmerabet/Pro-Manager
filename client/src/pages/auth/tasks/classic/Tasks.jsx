// Hooks
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

// Components
import AuthHeader from "../../components/AuthHeader";
import SectionHeader from "../../components/SectionHeader";
import NewTaskPopup from "./components/NewTaskPopup";
import ListTaskItem from "./components/ListTaskItem";
import GridTaskItem from "./components/GridTaskItem";

// Utils
import updatedMessageUtil from "../../../../utils/updatedMessageUtil";
import fetchUserTasksUtil from "./utils/fetchUserTasksUtil";
import getAccessTokenUtil from "./utils/getAccessTokenUtil";
import createTaskUtil from "./utils/createTaskUtil";
import deleteTaskUtil from "./utils/deleteTaskUtil";
import updateTaskUtil from "./utils/updateTaskUtil";

// Styles
import "./Tasks.css";
import filterTasksUtil from "./utils/filterTasksUtil";
import sortTasksUtil from "./utils/sortTasksUtil";
import fetchUserProjectsUtil from "../../projects/classic/utils/fetchUserProjectsUtil";
import GlobalSearch from "../../components/GlobalSearch";
import countMatchingRecords from "../../utils/countMatchingRecords";
import KanbanCardTask from "./components/KanbanCardTask";

export default function TasksPage({
  user,
  userId,
  setAuthentication,
  setPreviewModernUI,
  setCheckingNewUserDone
}) {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({});
  const [create, setCreate] = useState(0);
  const [newTaskPopupDisplay, setNewTaskPopupDisplay] = useState({
    active: false,
    type: "task",
  });
  const [newTaskCreated, setNewTaskCreated] = useState(0);
  const [loadingNewTask, setLoadingNewTask] = useState(false);
  const [deletedTaskId, setDeletedTaskId] = useState({});
  const [taskDeleted, setTaskDeleted] = useState(0);
  const [updatedTaskId, setUpdatedTaskId] = useState({});
  const [taskUpdated, setTaskUpdated] = useState(0);
  const [taskUpdates, setTaskUpdates] = useState({});
  const [openTaskClass, setOpenTaskClass] = useState("");
  const [search, setSearch] = useState("");
  const [filteredList, setFilteredList] = useState([]);
  const [selectedView, setSelectedView] = useState("list");
  const [taskPage, setTaskPage] = useState(0);
  const [kanbanPages, setKanbanPages] = useState({ 1: 0, 2: 0, 3: 0 });
  const [filter, setFilter] = useState({ state: "0", priority: "0" });
  const [applyFilters, setApplyFilters] = useState(0);
  const [newAccessToken, setNewAccessToken] = useState({
    counter: 0,
    type: "",
  });
  const [tries, setTries] = useState(0);
  const [loadTasks, setLoadTasks] = useState(0);
  const [tokenValidated, setTokenValidated] = useState(false);
  const [sort, setSort] = useState({ sort_by: "0", type: 1 });
  const [applySort, setApplySort] = useState(0);
  const [sortedList, setSortedList] = useState([]);
  const [globalSearch, setGlobalSearch] = useState("");
  const [globalSearchList, setGlobalSearchList] = useState([]);
  const [globalSearchInputFocus, setGlobalSearchInputFocus] = useState(false);
  const [tasksFetched, setTasksFetched] = useState(false);
  const [projectsFetched, setProjectsFetched] = useState(false);
  const [projects, setProjects] = useState([]);
  const [globalSearchClosed, setGlobalSearchClosed] = useState(false);
  const [groupBy, setGroupBy] = useState("");
  const [theme, setTheme] = useState("");

  const [searchParams] = useSearchParams();
  const view = searchParams.get("view");
  const filterInURL = searchParams.get("filter");

  const { token, sessionId, workspaceId } = JSON.parse(
    sessionStorage.getItem("authUser"),
  );

  useEffect(() => {
    const getUserTheme = async () => {
      const userTheme = await cookieStore.get("userTheme-" + userId);
      if (userTheme) {
        setTheme(userTheme.value);
      }
    };
    getUserTheme();
  }, []);

  useEffect(() => {
    if (view) {
      setSelectedView(view);
    }
    if (filterInURL) {
      filterInURL.split("&").forEach((filterProp) => {
        const keyValue = filterProp.split("=");
        let tempFilter = filter;
        tempFilter[keyValue[0]] = keyValue[1];
        setFilter(tempFilter);
      });
      setApplyFilters(applyFilters + 1);
    }
  }, []);

  useEffect(() => {
    // fetchTasks();
    fetchUserTasksUtil(
      workspaceId,
      tokenValidated,
      user,
      userId,
      sessionId,
      token,
      tries,
      setTries,
      newAccessToken,
      setNewAccessToken,
      setTasks,
      setTokenValidated,
      globalSearchList,
      setGlobalSearchList,
      setTasksFetched,
    );
  }, [newTaskCreated, taskDeleted, taskUpdated, loadTasks]);

  useEffect(() => {
    if (tasksFetched) {
      fetchUserProjectsUtil(
        workspaceId,
        tokenValidated,
        user,
        userId,
        sessionId,
        token,
        tries,
        setTries,
        newAccessToken,
        setNewAccessToken,
        setProjects,
        setTokenValidated,
        globalSearchList,
        setGlobalSearchList,
        setProjectsFetched,
      );
    }
  }, [tasksFetched]);

  useEffect(() => {
    if (newAccessToken.counter > 0) {
      // getAccessTokenAPI();
      getAccessTokenUtil(
        user,
        userId,
        sessionId,
        setTokenValidated,
        setTries,
        newAccessToken,
        loadTasks,
        setLoadTasks,
        create,
        setCreate,
        updatedTaskId,
        setUpdatedTaskId,
        deletedTaskId,
        setDeletedTaskId,
      );
    }
  }, [newAccessToken]);

  useEffect(() => {
    if (search !== "" || applyFilters > 0 || tasks || applySort === 0) {
      filterTasksUtil(
        filter,
        search,
        applySort === 0 ? tasks : sortedList,
        setFilteredList,
      );
    }
  }, [search, applyFilters, tasks, applySort]);

  useEffect(() => {
    setTaskPage(0);
  }, [search, applyFilters, applySort, selectedView]);

  useEffect(() => {
    setKanbanPages({ 1: 0, 2: 0, 3: 0 });
  }, [search, applyFilters, applySort, groupBy]);

  useEffect(() => {
    if (applySort > 0 || tasks) {
      setSortedList(sortTasksUtil(tasks, sort));
    }
    if (applySort > 0 && (applyFilters > 0 || search !== "")) {
      setFilteredList(sortTasksUtil(filteredList, sort));
    }
  }, [applySort, tasks]);

  useEffect(() => {
    if (Object.keys(newTask).length > 0 && create > 0) {
      // createNewTaskAPI();
      createTaskUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        newTask,
        tries,
        setTries,
        setCreate,
        newAccessToken,
        setNewAccessToken,
        newTaskCreated,
        setNewTaskCreated,
        setNewTask,
        setLoadingNewTask,
        newTaskPopupDisplay,
        setNewTaskPopupDisplay,
        setTokenValidated,
      );
    }
  }, [create]);

  useEffect(() => {
    if (!newTaskPopupDisplay.active) {
      setNewTask({});
    }
  }, [newTaskPopupDisplay]);

  const createNewTask = () => {
    if (newTask.project && newTask.project === "none") {
      setNewTask((current) => {
        delete current.project;
        current = {
          ...current,
          assigned_to: userId,
          workspace: workspaceId,
          created_by: userId,
          updated_by: userId,
        };
        return current;
      });
    } else {
      setNewTask({
        ...newTask,
        assigned_to: userId,
        workspace: workspaceId,
        created_by: userId,
        updated_by: userId,
      });
    }
    setCreate(create + 1);
    // navigate(0);
  };

  useEffect(() => {
    if (deletedTaskId.delete) {
      // deleteTaskAPI(deletedTaskId.taskId);
      deleteTaskUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        deletedTaskId,
        workspaceId,
        tries,
        setTries,
        setDeletedTaskId,
        newAccessToken,
        setNewAccessToken,
        taskDeleted,
        setTaskDeleted,
        setTokenValidated,
      );
    }
  }, [deletedTaskId]);

  const deleteTask = (id) => {
    setDeletedTaskId({ taskId: id, delete: true });
  };

  useEffect(() => {
    if (updatedTaskId.update) {
      // updateTaskAPI(updatedTaskId.taskId);
      updateTaskUtil(
        tokenValidated,
        user,
        sessionId,
        token,
        updatedTaskId,
        workspaceId,
        taskUpdates,
        tries,
        setTries,
        setUpdatedTaskId,
        newAccessToken,
        setNewAccessToken,
        taskUpdated,
        setTaskUpdated,
        setTaskUpdates,
        setTokenValidated,
      );
    }
  }, [updatedTaskId]);

  const completeTask = (id) => {
    setTaskUpdates({ state: 3, updated_by: userId });
    setUpdatedTaskId({ taskId: id, update: true });
  };

  const startTask = (id) => {
    setTaskUpdates({ state: 2, updated_by: userId });
    setUpdatedTaskId({ taskId: id, update: true });
  };

  const resetTask = (id) => {
    setTaskUpdates({ state: 1, updated_by: userId });
    setUpdatedTaskId({ taskId: id, update: true });
  };

  const hoverOverTask = (id) => {
    setTimeout(() => {
      setOpenTaskClass(id);
    }, 250);
  };

  const hoverOverTaskEnd = () => {
    setTimeout(() => {
      setOpenTaskClass("");
    }, 250);
  };

  let navigate = useNavigate();

  const openTask = (id) => {
    navigate(
      `/auth/${user}/classic/workspace/${workspaceId}/task/${id}?view=${selectedView}`,
    );
  };

  let myTasks = 0;

  let toDoTasks = 0;
  let doingTasks = 0;
  let doneTasks = 0;
  let highTasks = 0;
  let mediumTasks = 0;
  let lowTasks = 0;
  tasks.forEach((task) => {
    myTasks++;
    if (task.state === 1) {
      toDoTasks++;
    } else if (task.state === 2) {
      doingTasks++;
    } else if (task.state === 3) {
      doneTasks++;
    }
    if (task.priority === 1) {
      highTasks++;
    } else if (task.priority === 2) {
      mediumTasks++;
    } else if (task.priority === 3) {
      lowTasks++;
    }
  });

  let { projectsMatchingSearch, tasksMatchingSearch } = countMatchingRecords(
    globalSearchList,
    globalSearch,
  );

  const taskPageSize = selectedView === "list" ? 7 : 15;
  const taskSource =
    search === "" && applyFilters === 0
      ? applySort === 0
        ? tasks
        : sortedList
      : filteredList;
  const ownedTasks = taskSource.filter((task) => task.assigned_to === userId);
  const taskPageCount = Math.max(
    1,
    Math.ceil(ownedTasks.length / taskPageSize),
  );
  const visibleTasks = ownedTasks.slice(
    taskPage * taskPageSize,
    (taskPage + 1) * taskPageSize,
  );

  useEffect(() => {
    setTaskPage((currentPage) => Math.min(currentPage, taskPageCount - 1));
  }, [taskPageCount]);

  const kanbanTaskPageSize = 4;
  const kanbanTaskGroups = {
    1: taskSource.filter((task) =>
      groupBy === "state" ? task.state === 1 : task.priority === 1,
    ),
    2: taskSource.filter((task) =>
      groupBy === "state" ? task.state === 2 : task.priority === 2,
    ),
    3: taskSource.filter((task) =>
      groupBy === "state" ? task.state === 3 : task.priority === 3,
    ),
  };
  const kanbanTaskPageCounts = {
    1: Math.max(
      1,
      Math.ceil(kanbanTaskGroups[1].length / kanbanTaskPageSize),
    ),
    2: Math.max(
      1,
      Math.ceil(kanbanTaskGroups[2].length / kanbanTaskPageSize),
    ),
    3: Math.max(
      1,
      Math.ceil(kanbanTaskGroups[3].length / kanbanTaskPageSize),
    ),
  };
  const visibleKanbanTasks = {
    1: kanbanTaskGroups[1].slice(
      kanbanPages[1] * kanbanTaskPageSize,
      (kanbanPages[1] + 1) * kanbanTaskPageSize,
    ),
    2: kanbanTaskGroups[2].slice(
      kanbanPages[2] * kanbanTaskPageSize,
      (kanbanPages[2] + 1) * kanbanTaskPageSize,
    ),
    3: kanbanTaskGroups[3].slice(
      kanbanPages[3] * kanbanTaskPageSize,
      (kanbanPages[3] + 1) * kanbanTaskPageSize,
    ),
  };

  useEffect(() => {
    setKanbanPages((currentPages) => ({
      1: Math.min(currentPages[1], kanbanTaskPageCounts[1] - 1),
      2: Math.min(currentPages[2], kanbanTaskPageCounts[2] - 1),
      3: Math.min(currentPages[3], kanbanTaskPageCounts[3] - 1),
    }));
  }, [
    kanbanTaskPageCounts[1],
    kanbanTaskPageCounts[2],
    kanbanTaskPageCounts[3],
  ]);

  const renderPagination = (
    page,
    pageCount,
    changePage,
    label = "tasks",
    className = "",
  ) => (
    <div className={`tasks-pagination poppins-regular ${className}`}>
      <span className="pagination-status">
        Page {page + 1} of {pageCount}
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-button"
          disabled={page === 0}
          onClick={() => changePage(page - 1)}
          aria-label={`Show previous ${label}`}
        >
          Previous
        </button>
        <button
          type="button"
          className="pagination-button"
          disabled={page >= pageCount - 1}
          onClick={() => changePage(page + 1)}
          aria-label={`Show next ${label}`}
        >
          Next
        </button>
      </div>
    </div>
  );

  const closeGlobalSearch = () => {
    setGlobalSearchClosed(true);
    setGlobalSearchInputFocus(false);
    setGlobalSearch("");
    setTimeout(() => {
      setGlobalSearchClosed(false);
    }, 500);
  };

  const kanbanColumns = [
    { display: "To do", state: 1, class: "todo" },
    { display: "Doing", state: 2, class: "doing" },
    { display: "Done", state: 3, class: "done" },
    { display: "High", priority: 1, class: "high" },
    { display: "Medium", priority: 2, class: "medium" },
    { display: "Low", priority: 3, class: "low" },
  ];

  return (
    <div
      className={
        "tasks-page" + (theme === "light" || theme === "" ? " light" : " dark")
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
          token={token}
          setPreviewModernUI={setPreviewModernUI}
          setCheckingNewUserDone={setCheckingNewUserDone}
          theme={theme}
        />
      </div>
      <div className="container">
        {(globalSearch !== "" || globalSearchInputFocus) &&
        !globalSearchClosed ? (
          <div>
            <div
              className="global-search-container"
              onClick={() => closeGlobalSearch()}
            ></div>
            <GlobalSearch
              globalSearch={globalSearch}
              setGlobalSearch={setGlobalSearch}
              setGlobalSearchInputFocus={setGlobalSearchInputFocus}
              globalSearchList={globalSearchList}
              user={user}
              projectsMatchingSearch={projectsMatchingSearch}
              tasksMatchingSearch={tasksMatchingSearch}
              closeGlobalSearch={closeGlobalSearch}
              theme={theme}
            />
          </div>
        ) : (
          ""
        )}
        <SectionHeader
          title="Your tasks"
          selectedView={selectedView}
          setSelectedView={setSelectedView}
          page="tasks"
          popupDisplay={newTaskPopupDisplay}
          setPopupDisplay={setNewTaskPopupDisplay}
          search={search}
          setSearch={setSearch}
          filter={filter}
          setFilter={setFilter}
          applyFilters={applyFilters}
          setApplyFilters={setApplyFilters}
          sort={sort}
          setSort={setSort}
          applySort={applySort}
          setApplySort={setApplySort}
          groupBy={groupBy}
          setGroupBy={setGroupBy}
          theme={theme}
        />
        <ul className={"tasks " + selectedView}>
          {selectedView === "kanban" ? (
            <div className="kanban-board">
              {kanbanColumns.map((column, index) => {
                if (column[groupBy]) {
                  return (
                    <div
                      className={"kanban-column " + column.class}
                      key={index}
                    >
                      {groupBy === "state" && column.state ? (
                        <div className="column-header poppins-bold">
                          {column.display}
                          <span className="tasks-count poppins-semibold">
                            {kanbanTaskGroups[column.state].length}
                          </span>
                        </div>
                      ) : groupBy === "priority" && column.priority ? (
                        <div className="column-header poppins-bold">
                          {column.display}
                          <span className="tasks-count poppins-semibold">
                            {kanbanTaskGroups[column.priority].length}
                          </span>
                        </div>
                      ) : (
                        ""
                      )}
                      {visibleKanbanTasks[column.state || column.priority].map(
                        (task) => (
                          <KanbanCardTask
                            key={task.task_id}
                            task={task}
                            projects={projects}
                            projectsFetched={projectsFetched}
                            openTaskClass={openTaskClass}
                            openTask={openTask}
                            hoverOverTask={hoverOverTask}
                            hoverOverTaskEnd={hoverOverTaskEnd}
                            updatedStatus={updatedMessageUtil(
                              new Date(task.updated_on),
                            )}
                            startTask={startTask}
                            completeTask={completeTask}
                            resetTask={resetTask}
                            deleteTask={deleteTask}
                            userId={userId}
                            theme={theme}
                          />
                        ),
                      )}
                      {tasksFetched
                        ? renderPagination(
                            kanbanPages[column.state || column.priority],
                            kanbanTaskPageCounts[
                              column.state || column.priority
                            ],
                            (page) =>
                              setKanbanPages((currentPages) => ({
                                ...currentPages,
                                [column.state || column.priority]: page,
                              })),
                            "tasks",
                            "kanban-pagination",
                          )
                        : null}
                    </div>
                  );
                }
              })}
            </div>
          ) : search === "" && applyFilters === 0 ? (
            applySort === 0 ? (
              visibleTasks.map((task) => {
                if (task.assigned_to === userId) {
                  let updated = new Date(task.updated_on);
                  const updatedStatus = updatedMessageUtil(updated);
                  if (selectedView === "list") {
                    return (
                      <ListTaskItem
                        key={task.task_id}
                        task={task}
                        userId={userId}
                        hoverOverTask={hoverOverTask}
                        hoverOverTaskEnd={hoverOverTaskEnd}
                        updatedStatus={updatedStatus}
                        openTaskClass={openTaskClass}
                        openTask={openTask}
                        startTask={startTask}
                        completeTask={completeTask}
                        resetTask={resetTask}
                        deleteTask={deleteTask}
                        theme={theme}
                      />
                    );
                  } else {
                    return (
                      <GridTaskItem
                        key={task.task_id}
                        task={task}
                        projects={projects}
                        projectsFetched={projectsFetched}
                        openTaskClass={openTaskClass}
                        openTask={openTask}
                        hoverOverTask={hoverOverTask}
                        hoverOverTaskEnd={hoverOverTaskEnd}
                        updatedStatus={updatedStatus}
                        startTask={startTask}
                        completeTask={completeTask}
                        resetTask={resetTask}
                        deleteTask={deleteTask}
                        userId={userId}
                        theme={theme}
                      />
                    );
                  }
                }
              })
            ) : (
              visibleTasks.map((task) => {
                if (task.assigned_to === userId) {
                  let updated = new Date(task.updated_on);
                  const updatedStatus = updatedMessageUtil(updated);
                  if (selectedView === "list") {
                    return (
                      <ListTaskItem
                        key={task.task_id}
                        task={task}
                        userId={userId}
                        hoverOverTask={hoverOverTask}
                        hoverOverTaskEnd={hoverOverTaskEnd}
                        updatedStatus={updatedStatus}
                        openTaskClass={openTaskClass}
                        openTask={openTask}
                        startTask={startTask}
                        completeTask={completeTask}
                        resetTask={resetTask}
                        deleteTask={deleteTask}
                        theme={theme}
                      />
                    );
                  } else {
                    return (
                      <GridTaskItem
                        key={task.task_id}
                        task={task}
                        projects={projects}
                        projectsFetched={projectsFetched}
                        openTaskClass={openTaskClass}
                        openTask={openTask}
                        hoverOverTask={hoverOverTask}
                        hoverOverTaskEnd={hoverOverTaskEnd}
                        updatedStatus={updatedStatus}
                        startTask={startTask}
                        completeTask={completeTask}
                        resetTask={resetTask}
                        deleteTask={deleteTask}
                        userId={userId}
                        theme={theme}
                      />
                    );
                  }
                }
              })
            )
          ) : (
            visibleTasks.map((task) => {
              if (task.assigned_to === userId) {
                let updated = new Date(task.updated_on);
                const updatedStatus = updatedMessageUtil(updated);
                if (selectedView === "list") {
                  return (
                    <ListTaskItem
                      key={task.task_id}
                      task={task}
                      userId={userId}
                      hoverOverTask={hoverOverTask}
                      hoverOverTaskEnd={hoverOverTaskEnd}
                      updatedStatus={updatedStatus}
                      openTaskClass={openTaskClass}
                      openTask={openTask}
                      startTask={startTask}
                      completeTask={completeTask}
                      resetTask={resetTask}
                      deleteTask={deleteTask}
                      theme={theme}
                    />
                  );
                } else {
                  return (
                    <GridTaskItem
                      key={task.task_id}
                      task={task}
                      projects={projects}
                      projectsFetched={projectsFetched}
                      openTaskClass={openTaskClass}
                      openTask={openTask}
                      hoverOverTask={hoverOverTask}
                      hoverOverTaskEnd={hoverOverTaskEnd}
                      updatedStatus={updatedStatus}
                      startTask={startTask}
                      completeTask={completeTask}
                      resetTask={resetTask}
                      deleteTask={deleteTask}
                      userId={userId}
                      theme={theme}
                    />
                  );
                }
              }
            })
          )}
          {selectedView !== "kanban" && tasksFetched
            ? renderPagination(taskPage, taskPageCount, setTaskPage)
            : null}
          {loadingNewTask ? (
            <div className="loading-new-task poppins-regular">
              Creating a new task ...
            </div>
          ) : (
            ""
          )}
        </ul>
        {myTasks === 0 ? (
          <div className="no-tasks">
            <h3 className="no-tasks-message poppins-regular">
              You have no tasks in this workspace
            </h3>
          </div>
        ) : (
          ""
        )}
        {newTaskPopupDisplay.active ? (
          <NewTaskPopup
            newTask={newTask}
            setNewTask={setNewTask}
            createNewTask={createNewTask}
            popupDisplay={newTaskPopupDisplay}
            setPopupDisplay={setNewTaskPopupDisplay}
            user={user}
            userId={userId}
            theme={theme}
            workspace={workspaceId}
          />
        ) : (
          ""
        )}
      </div>
    </div>
  );
}

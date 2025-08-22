import React, { useState } from "react";
import { toast } from "react-toastify";
import EditTasksModal from "./EditTasksModal";
import AddTaskModal from "./AddTaskModal";
import TaskTable from "./TaskTable";
import DeleteTaskModal from "./DeleteTaskModal";
import ClearAllDataModal from "./ClearAllDataModal";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";

export default function Home() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const response = await fetch("http://localhost:8000/tasks");
      return await response.json();
    },
  });

  const tasks = data;
  const loading = isLoading;
  const isError = error;
  const queryClient = useQueryClient();
  const mutationAddTask = useMutation({
    mutationFn: async (newTask) => {
      return fetch("http://localhost:8000/tasks", {
        method: "POST",
        hedaers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newTask),
      }).then((response) => response.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setTaskName("");
      setShowAddTask(false);
      toast.success("Task Added Successfully!");
    },
  });
  const mutationEditTask = useMutation({
    mutationFn: async (editTask) => {
      return fetch(`http://localhost:8000/tasks/${editIndex}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editTask),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setEditedTaskName("");
      setEditIndex(null);
      setShowEditTaskModal(false);
      toast.success("Task Edited Successfully!");
    },
  });
  const mutationDeleteTask = useMutation({
    mutationFn: async (deleteTask) => {
      return fetch(`http://localhost:8000/tasks/${deleteTaskIndex}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setShowDeleteModal(false);
      toast.success("Task Deleted Successfully!");
    },
  });
  const mutationClearAllData = useMutation({
    mutationFn: async (cleareAllTasks) => {
      return await Promise.all(
        tasks.map((task) => {
          return fetch(`http://localhost:8000/tasks/${task.id}`, {
            method: "DELETE",
          });
        })
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setShowClearAllDataModal(false);
      toast.info("All Tasks Cleared!");
    },
  });
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [editedTaskName, setEditedTaskName] = useState("");
  const [showEditTaskModal, setShowEditTaskModal] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [deleteTaskIndex, setDeleteTaskIndex] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showClearAllDataModal, setShowClearAllDataModal] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (tasks.find((task) => task.task === taskName)) {
      toast.warning("Task Already Exists!");
    } else {
      mutationAddTask.mutate({ task: taskName, id: `${tasks.length}` });
    }
  };

  const handleEditTaskSubmit = async (e) => {
    e.preventDefault();
    if (tasks.includes(editedTaskName) && tasks[editIndex] !== editedTaskName) {
      toast.warning("Task Already Exists!");
      return;
    } else {
      mutationEditTask.mutate({ task: editedTaskName });
    }
  };

  const handleDeleteTask = async () => {
    mutationDeleteTask.mutate();
  };

  const handleClearAll = async () => {
    mutationClearAllData.mutate();
  };

  return (
    <>
      {showAddTask && (
        <AddTaskModal
          setShowAddTask={setShowAddTask}
          handleSubmit={handleSubmit}
          taskName={taskName}
          setTaskName={setTaskName}
        />
      )}

      {showEditTaskModal && (
        <EditTasksModal
          setShowEditTaskModal={setShowEditTaskModal}
          handleEditTaskSubmit={handleEditTaskSubmit}
          editedTaskName={editedTaskName}
          setEditedTaskName={setEditedTaskName}
        />
      )}

      {showDeleteModal && (
        <DeleteTaskModal
          handleDeleteTask={handleDeleteTask}
          setShowDeleteModal={setShowDeleteModal}
        />
      )}

      {showClearAllDataModal && (
        <ClearAllDataModal
          setShowClearAllDataModal={setShowClearAllDataModal}
          handleClearAll={handleClearAll}
        />
      )}

      <div className="w-full mt-20 flex flex-col items-center gap-10">
        <h1 className="text-4xl font-bold text-gray-800">To Do List Project</h1>

        <div className="overflow-x-auto w-3/4 flex flex-col gap-10">
          <div className="w-full flex justify-center gap-4">
            <button
              className="px-7 py-2 bg-[#0078F8] text-white rounded-md hover:bg-white hover:text-[#0078F8] border border-[#0078F8]"
              onClick={() => {
                setTaskName("");
                setEditedTaskName("");
                setShowAddTask(true);
              }}
            >
              Add Task
            </button>

            <button
              className="px-7 py-2 bg-red-500 text-white rounded-md hover:bg-white hover:text-red-500 border border-red-500"
              onClick={() => setShowClearAllDataModal(true)}
            >
              Clear All
            </button>
          </div>

          <TaskTable
            loading={loading}
            isError={isError}
            tasks={tasks}
            setEditedTaskName={setEditedTaskName}
            setEditIndex={setEditIndex}
            setShowEditTaskModal={setShowEditTaskModal}
            handleDeleteTask={handleDeleteTask}
            setShowDeleteModal={setShowDeleteModal}
            setDeleteTaskIndex={setDeleteTaskIndex}
          />
        </div>
      </div>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Plus } from "lucide-react";
import SideBar from "./components/SideBar";
import TabsMenu from "./components/TabsMenu";
import Header from "./components/Header";
import TaskModal from "./components/TaskModal";
import DeleteConfirmDialog from "./components/DeleteConfirmDialog";
import TagModal, { TagColor } from "./components/TagModal"; //TagModal,TagColor追加
import DeleteTagDialog from "./components/DeleteTagDialog"; //追加
import { Tag, Task } from "./lib/supabase"; //追加
import { toast } from "sonner"; //追加
import {
  createTag,
  createTask,
  deleteTag, //追加
  deleteTask, //追加
  fetchTags,
  fetchTasks,
  toggleTaskCompletion, //追加
  toggleTaskImportant, //追加
  updateTag, //追加
  updateTask, //追加
} from "./actions/supabaseActions"; //追加

// export type Task = {
//   id: string;
//   title: string;
//   description: string | null;
//   due_date: string | null;
//   priority: "low" | "medium" | "high";
//   completed: boolean;
//   important: boolean;
//   tags?: string[];
// };

// // 追加：Tag型定義
// export type Tag = {
//   id: string;
//   name: string;
//   color: string;
//   text_color: string;
// };

// const sampleTasks: Task[] = [
//   {
//     id: "1",
//     title: "テストタスク",
//     description: "テストタスクの説明",
//     due_date: "2025-05-31",
//     priority: "medium",
//     completed: false,
//     important: false,
//     tags: ["仕事"],
//   },
//   {
//     id: "2",
//     title: "テストタスク２",
//     description: "テストタスク２の説明",
//     due_date: "2025-06-08",
//     priority: "high",
//     completed: true,
//     important: true,
//     tags: ["個人"],
//   },
// ];

// const sampleTags: Tag[] = [
//   {
//     id: "1",
//     name: "仕事",
//     color: "bg-blue-100 dark:bg-opacity-75",
//     text_color: "text-blue-700",
//   },
//   {
//     id: "2",
//     name: "個人",
//     color: "bg-green-100 dark:bg-opacity-75",
//     text_color: "text-green-700",
//   },
// ];

export type FilterType = "all" | "important" | "today" | "scheduled" | "tag";

export default function Home() {
  // const [tasks, setTasks] = useState(sampleTasks);
  const [tasks, setTasks] = useState<Task[]>([]); //変更
  // const [tags, setTags] = useState(sampleTags);
  const [tags, setTags] = useState<Tag[]>([]); //変更
  const [loading, setLoading] = useState(true); //追加

  const [searchQuery, setSearchQuery] = useState("");
  const [currentFilter, setCurrentFilter] = useState<FilterType>("all");
  const [selectedTagName, setSelectedTagName] = useState<string | null>(null);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [currentEditTask, setCurrentEditTask] = useState<Task | undefined>(
    undefined,
  );

  //追加： 削除確認ダイアログの状態
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  // 追加：初期データの読み込み
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      await loadTasks();
      await loadTags();
      setLoading(false);
    };
    loadInitialData();
  }, []);

  // 追加：タスクの読み込み
  const loadTasks = async () => {
    const { success, tasks: fetchedTasks, error } = await fetchTasks();
    if (success && fetchedTasks) {
      setTasks(fetchedTasks as Task[]);
    } else if (error) {
      toast.error("エラー", {
        description: error,
      });
    }
  };

  // 追加：タグの読み込み
  const loadTags = async () => {
    const { success, tags: fetchedTags, error } = await fetchTags();
    if (success && fetchedTags) {
      setTags(fetchedTags);
    } else if (error) {
      toast.error("エラー", {
        description: error,
      });
    }
  };

  //追加：タグモーダルの状態
  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [tagModalMode, setTagModalMode] = useState<"add" | "edit">("add");
  const [currentEditTag, setCurrentEditTag] = useState<Tag | null>(null);

  // 追加：タグの色設定
  const [availableTagColors] = useState<TagColor[]>([
    { id: "blue", name: "青", value: "bg-blue-500" },
    { id: "green", name: "緑", value: "bg-green-500" },
    { id: "amber", name: "黄", value: "bg-amber-500" },
    { id: "red", name: "赤", value: "bg-red-500" },
    { id: "purple", name: "紫", value: "bg-purple-500" },
    { id: "pink", name: "ピンク", value: "bg-pink-500" },
    { id: "indigo", name: "藍", value: "bg-indigo-500" },
    { id: "cyan", name: "水色", value: "bg-cyan-500" },
  ]);

  // 追加：タグ削除確認ダイアログの状態
  const [isDeleteTagDialogOpen, setIsDeleteTagDialogOpen] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<Tag | null>(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split("T")[0];

  const handleTagFilter = (tagName: string) => {
    setCurrentFilter("tag");
    setSelectedTagName(tagName);
  };

  const getFilteredTasks = () => {
    let filtered = tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.description &&
          task.description.toLowerCase().includes(searchQuery.toLowerCase())),
    );

    switch (currentFilter) {
      case "important":
        filtered = filtered.filter((task) => task.important);
        break;
      case "today":
        filtered = filtered.filter((task) => task.due_date === todayStr);
        break;
      case "scheduled":
        filtered = filtered.filter(
          (task) => task.due_date && task.due_date !== "",
        );
        break;
      case "tag":
        filtered = filtered.filter((task) =>
          task.tags?.includes(selectedTagName || ""),
        );
        break;
    }

    return filtered;
  };

  const filteredTasks = getFilteredTasks();

  const changeFilter = (filter: FilterType) => {
    setCurrentFilter(filter);
    if (filter === "all") {
      setSelectedTagName(null);
    }
  };

  const getTagColors = () => {
    const tagColors: Record<string, { color: string; textColor: string }> = {};

    tags.forEach((tag) => {
      tagColors[tag.name] = {
        color: tag.color,
        textColor: tag.text_color,
      };
    });

    return tagColors;
  };

  const tagColors = getTagColors();
  // console.log("tagColors", tagColors);
  // console.log("tags", tags);

  const toggleTaskComplete = async (taskId: string) => {
    const { success, error } = await toggleTaskCompletion(taskId);

    if (success) {
      await loadTasks();
    } else if (error) {
      toast.error("エラー", {
        description: error,
      });
    }
  };

  const toggleTaskImportantFlag = async (taskId: string) => {
    const { success, error } = await toggleTaskImportant(taskId);

    if (success) {
      await loadTasks();
    } else if (error) {
      toast.error("エラー", {
        description: error,
      });
    }
  };

  const handleAddTask = async (taskData: Omit<Task, "id" | "completed">) => {
    // Task型のうち、Omitでid, created_atを除外した値を渡す
    const { success, error } = await createTask({
      //success, errorを受け取る
      ...taskData, //taskDataに
      completed: false, //completed: falseでタスク作成
    });

    if (success) {
      //正常処理時は
      await loadTasks(); //タスクの再取得
      toast.success("タスクが追加されました", {
        //処理正常終了のメッセージ表示
        description: `「${taskData.title}」が正常に追加されました。`,
      });
    } else if (error) {
      toast.error("エラー", {
        //エラーの場合はエラー通知
        description: error,
      });
    }
  };

  const handleEditTask = async (taskData: Omit<Task, "id" | "completed">) => {
    if (!currentEditTask) return;

    const { success, error } = await updateTask(currentEditTask.id, {
      ...taskData,
      completed: currentEditTask.completed,
    });

    if (success) {
      await loadTasks();
      toast.success("タスクが更新されました", {
        description: `「${taskData.title}」が正常に更新されました。`,
      });
    } else if (error) {
      toast.error("エラー", {
        description: error,
      });
    }
  };

  // 追加：タスクの保存（追加または編集）
  const handleSaveTask = async (taskData: Omit<Task, "id" | "completed">) => {
    //async/awaitに
    if (modalMode === "add") {
      await handleAddTask(taskData); //変更
    } else {
      await handleEditTask(taskData); //変更
    }
  };

  // 追加：タスク編集モーダルを開く
  const openEditModal = (task: Task) => {
    setCurrentEditTask(task);
    setModalMode("edit");
    setIsTaskModalOpen(true);
  };

  // 追加：タスク追加モーダルを開く
  const openAddModal = () => {
    setCurrentEditTask(undefined);
    setModalMode("add");
    setIsTaskModalOpen(true);
  };

  // 追加：タスク削除ダイアログを開く
  const openDeleteDialog = (taskId: string) => {
    setTaskToDelete(taskId);
    setIsDeleteDialogOpen(true);
  };

  // 追加：タスクを削除
  // const handleDeleteTask = () => {
  //   if (!taskToDelete) return;

  //   setTasks(tasks.filter((task) => task.id !== taskToDelete));

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;

    const taskToDeleteObj = tasks.find((task) => task.id === taskToDelete);
    if (!taskToDeleteObj) return;

    const { success, error } = await deleteTask(taskToDelete);

    if (success) {
      await loadTasks();
      toast.success("タスクが削除されました", {
        description: `「${taskToDeleteObj.title}」が削除されました。`,
      });
    } else if (error) {
      toast.error("エラー", {
        description: error,
      });
    }

    // ダイアログを閉じる
    setIsDeleteDialogOpen(false);
    setTaskToDelete(null);
  };

  // 追加：タグモーダルを開く関数
  const openAddTagModal = () => {
    setTagModalMode("add");
    setCurrentEditTag(null);
    setIsTagModalOpen(true);
  };

  const openEditTagModal = (tag: Tag) => {
    setTagModalMode("edit");
    setCurrentEditTag(tag);
    setIsTagModalOpen(true);
  };

  // 変更：新しいタグを追加
  // const handleAddTag = (name: string, colorId: string) => {
  const handleAddTag = async (name: string, colorId: string) => {
    const selectedColor = availableTagColors.find(
      (color) => color.id === colorId,
    );
    if (!selectedColor) return;

    // 色の設定を作成
    const colorClass = selectedColor.value;
    const baseColor = colorClass.replace("bg-", "").replace("-500", "");

    // 静的なクラス名を使用して色を設定
    const colorValue = `bg-${baseColor}-100 dark:bg-opacity-75`;
    const textColorValue = `text-${baseColor}-700`;

    // 開発時のデバッグ用
    console.log(
      `Creating tag with color: ${colorValue}, textColor: ${textColorValue}`,
    );

    //追加
    const { success, error } = await createTag(
      name,
      colorValue,
      textColorValue,
    );

    if (success) {
      //正常処理時は
      await loadTags(); //タグの再取得
      toast.success("タグが追加されました", {
        //処理正常終了のメッセージ表示
        description: `「${name}」タグが正常に追加されました。`,
      });
    } else if (error) {
      toast.error("エラー", {
        //エラーの場合はエラー通知
        description: error,
      });
    }
  };

  //   setTags([
  //     ...tags,
  //     {
  //       id: new Date().getTime().toString(),
  //       name,
  //       color: colorValue,
  //       text_color: textColorValue,
  //     },
  //   ]);
  // };

  // 追加：タグを更新
  const handleUpdateTag = async (id: string, name: string, colorId: string) => {
    const selectedColor = availableTagColors.find(
      (color) => color.id === colorId,
    );
    if (!selectedColor) return;

    // 色の設定を作成
    const colorClass = selectedColor.value;
    const baseColor = colorClass.replace("bg-", "").replace("-500", "");

    // 静的なクラス名を使用して色を設定
    const colorValue = `bg-${baseColor}-100 dark:bg-opacity-75`;
    const textColorValue = `text-${baseColor}-700`;

    const { success, error } = await updateTag(
      id,
      name,
      colorValue,
      textColorValue,
    );

    if (success) {
      // タグ名が変更された場合、フィルターも更新
      const oldTag = tags.find((t) => t.id === id);
      if (
        oldTag &&
        currentFilter === "tag" &&
        selectedTagName === oldTag.name
      ) {
        setSelectedTagName(name);
      }

      await loadTags();
      await loadTasks();
      toast.success("タグが更新されました", {
        description: `「${name}」タグが正常に更新されました。`,
      });
    } else if (error) {
      toast.error("エラー", {
        description: error,
      });
    }
  };

  // 追加：タグモーダルのonSubmit
  const handleTagModalSubmit = async (
    name: string,
    colorId: string,
    id?: string,
  ) => {
    if (tagModalMode === "add") {
      await handleAddTag(name, colorId);
    } else if (tagModalMode === "edit" && id) {
      await handleUpdateTag(id, name, colorId);
    }
  };

  // 追加：タグ削除ダイアログを開く
  const openDeleteTagDialog = (tag: Tag) => {
    setTagToDelete(tag);
    setIsDeleteTagDialogOpen(true);
  };

  // 追加：タグを削除
  const handleDeleteTag = async () => {
    if (!tagToDelete) return;
    const { success, error } = await deleteTag(tagToDelete.id);
    if (success) {
      // タグが削除されたら、そのタグでフィルタリングしていた場合はすべてのタスクを表示
      if (currentFilter === "tag" && selectedTagName === tagToDelete.name) {
        setCurrentFilter("all");
        setSelectedTagName(null);
      }
      await loadTags();
      await loadTasks();

      toast.success("タグが削除されました", {
        description: `「${tagToDelete.name}」タグが削除されました。`,
      });
    } else if (error) {
      toast.error("エラー", {
        description: error,
      });
    }

    // ダイアログを閉じる
    setIsDeleteTagDialogOpen(false);
    setTagToDelete(null);
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto p-4 md:p-6">
        {/* ヘッダー */}
        {/* <header className="flex items-center justify-between py-4">
         <div className="flex items-center gap-2">
           <h1 className="text-xl font-bold">Next Tasks</h1>
         </div>
       </header> */}
        <Header />
        <main className="mt-8">
          <div className="grid gap-6 md:grid-cols-[250px_1fr]">
            {/* サイドバー */}
            <SideBar
              //props追加
              currentFilter={currentFilter}
              tags={tags}
              selectedTagName={selectedTagName}
              handleTagFilter={handleTagFilter}
              changeFilter={changeFilter}
              openAddTagModal={openAddTagModal} //追加
              openEditTagModal={openEditTagModal} //追加
              openDeleteTagDialog={openDeleteTagDialog} //追加
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">すべてのタスク</h2>
                <Button size="sm" className="gap-1" onClick={openAddModal}>
                  <Plus className="h-4 w-4" />
                  新しいタスク
                </Button>
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="タスクを検索..."
                  className="max-w-xs"
                  value={searchQuery} //追加
                  onChange={(e) => setSearchQuery(e.target.value)} //追加
                />
              </div>

              {/* 追加：ローディング条件 */}
              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                //タブメニュー
                <TabsMenu
                  tasks={filteredTasks}
                  tagColors={tagColors}
                  toggleTaskComplete={toggleTaskComplete}
                  toggleTaskImportantFlag={toggleTaskImportantFlag}
                  openEditModal={openEditModal} //追加
                  openDeleteDialog={openDeleteDialog} //追加
                />
              )}
            </div>
          </div>
        </main>
      </div>
      {/* 追加：タスクモーダル（追加・編集共用） */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        editTask={currentEditTask}
        mode={modalMode}
        availableTags={tags.map((tag) => tag.name)}
        tagColors={tagColors}
      />

      {/* 追加：タスク削除ダイアログ */}
      <DeleteConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setTaskToDelete(null);
        }}
        onConfirm={handleDeleteTask}
        title="タスクを削除"
        description="このタスクを削除してもよろしいですか？この操作は元に戻せません。"
      />
      {/* 追加：タグモーダル */}
      <TagModal
        isOpen={isTagModalOpen}
        mode={tagModalMode}
        onClose={() => {
          setIsTagModalOpen(false);
          setCurrentEditTag(null);
        }}
        onSubmit={handleTagModalSubmit}
        existingTagNames={
          tagModalMode === "edit" && currentEditTag
            ? tags.filter((t) => t.id !== currentEditTag.id).map((t) => t.name)
            : tags.map((t) => t.name)
        }
        availableColors={availableTagColors}
        editTag={currentEditTag}
      />
      {/* 追加：タグ削除確認ダイアログ */}
      <DeleteTagDialog
        isOpen={isDeleteTagDialogOpen}
        onClose={() => {
          setIsDeleteTagDialogOpen(false);
          setTagToDelete(null);
        }}
        onConfirm={handleDeleteTag}
        tagName={tagToDelete?.name || ""}
      />
    </div>
  );
}

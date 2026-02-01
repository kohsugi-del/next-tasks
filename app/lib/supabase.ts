import { createClient } from "@supabase/supabase-js"; //supabase、createClientインポート

//環境変数の読み込み
//.env.local.よりSUPABASE_URLをstringとして読み込み、supabaseUrlに格納
const supabaseUrl = process.env.SUPABASE_URL as string;
//.env.local.よりSUPABASE_ANON_KEYをstringとして読み込み、supabaseAnonKeyに格納
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY as string;

//supabaseUrl, supabaseAnonKeyを引数にsupabaseクライアントを生成
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 型定義
export type Task = {
  id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: "low" | "medium" | "high";
  completed: boolean;
  important: boolean;
  created_at?: string;
  user_id?: string | null; //今後の拡張を考慮して、user_idを定義
  tags?: string[];
};

export type Tag = {
  id: string;
  name: string;
  color: string;
  text_color: string;
  created_at?: string;
  user_id?: string | null; //今後の拡張を考慮して、user_idを定義
};

export type TaskTag = {
  task_id: string;
  tag_id: string;
};

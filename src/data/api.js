// Única porta de acesso aos dados. As telas não sabem se estão falando com o
// Supabase ou com o modo demonstração.
import { demoApi } from './demoApi'
import { supabase } from './supabase'
import { supabaseApi } from './supabaseApi'

export const isDemo = !supabase
export const api = isDemo ? demoApi : supabaseApi

// DATA LAYER backed by Supabase PostgreSQL.
const { createClient } = require('@supabase/supabase-js');

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in server/.env');
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const clean = obj => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

class Collection {
  constructor(name) {
    this.name = name;
  }

  async all(fn = () => true) {
    const { data, error } = await supabase.from(this.name).select('*');
    if (error) throw new Error(error.message);
    return (data || []).filter(fn);
  }

  async get(id) {
    if (!id) return null;
    const { data, error } = await supabase.from(this.name).select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  }

  async create(d) {
    const { data, error } = await supabase.from(this.name).insert(clean(d)).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async update(id, p) {
    if (!id) return null;
    const payload = clean(p);
    if (!Object.keys(payload).length) return this.get(id);
    const { data, error } = await supabase.from(this.name).update(payload).eq('id', id).select().maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  }

  async remove(id) {
    if (!id) return false;
    const { error } = await supabase.from(this.name).delete().eq('id', id);
    if (error) throw new Error(error.message);
    return true;
  }
}

const names = ['users', 'departments', 'students', 'subjects', 'marks', 'templates', 'messages', 'logs'];
module.exports = Object.fromEntries(names.map(k => [k, new Collection(k)]));

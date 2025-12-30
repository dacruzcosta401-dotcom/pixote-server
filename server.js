const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
  'https://crobedidsymqeprztlzi.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNyb2JlZGlkc3ltcWVwcnp0bHppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NDY1NTUsImV4cCI6MjA4MjUyMjU1NX0.HkboDVrsHfRn6B05KTz_M-fL6IGEy_ljNC0sUmhCleg'
);

const CLIENT_PASSWORD = "Px0t3@S3cr3t#2025";

app.post('/validate', async (req, res) => {
  if (req.headers['authorization'] !== CLIENT_PASSWORD) {
    return res.status(401).json({ success: false, message: 'Não autorizado' });
  }

  try {
    const { key, hwid } = req.body;
    
    const { data, error } = await supabase
      .from('chaves_acesso')
      .select('*')
      .eq('chave', key)
      .single();

    if (error || !data) {
      return res.json({ success: false, message: 'Key inválida' });
    }

    if (data.hwid && data.hwid !== '' && data.hwid !== hwid) {
      return res.json({ success: false, message: 'Key já em uso!' });
    }

    if (!data.hwid || data.hwid === '') {
      await supabase
        .from('chaves_acesso')
        .update({ hwid: hwid })
        .eq('id', data.id);
    }

    res.json({ success: true, message: 'Key válida!' });
    
  } catch (err) {
    res.json({ success: false, message: 'Erro no servidor' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));

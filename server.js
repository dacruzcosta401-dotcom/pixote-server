const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

// ⚠️ NÃO COLOQUE AS CHAVES AQUI! ⚠️
// O RENDER JÁ TEM AS CHAVES CONFIGURADAS!

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const CLIENT_PASSWORD = process.env.CLIENT_PASSWORD;

// Verifica se está configurado
if (!supabaseUrl || !supabaseKey || !CLIENT_PASSWORD) {
  console.error('❌ ERRO: Configure SUPABASE_URL, SUPABASE_ANON_KEY e CLIENT_PASSWORD no Render!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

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
    console.error('Erro:', err);
    res.json({ success: false, message: 'Erro no servidor' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Servidor rodando na porta ${PORT}`));

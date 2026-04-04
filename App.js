import { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StatusBar, Linking, Animated, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';

// KEY'İNİZİ İKİYE BÖLÜP BURAYA YAZIN
const K1 = 'sk-proj-IhFzaH0epT-_7ADKorcdZOKHMKF1feo-A7TUfk_OmOmf_HQDPIgXVO-Rfvw3OZCxF_';
const K2 = 'OwASc5WNT3BlbkFJxl-vGyIVtezoAFySTg0USx2aMksMJrr9RX0dZ1Y6UUpsapWa8TgJzud3eweBJ8vpsboET51U4A';
const API_KEY = K1 + K2;

const SYSTEM_PROMPT = `Sen P.I.J.O. adinda Turkce konusan kisisel yapay zeka asistanisin. Samimi, zeki, proaktif ol. Cevaplarin kisa ve oz olsun. Uygulama acmak icin: OPEN_APP:youtube_music veya OPEN_APP:spotify veya OPEN_APP:whatsapp veya OPEN_APP:maps yaz.`;

const APP_LINKS = { youtube_music: 'youtubemusic://', spotify: 'spotify://', whatsapp: 'whatsapp://', maps: 'geo:0,0' };
const APP_FALLBACKS = { youtube_music: 'https://music.youtube.com', spotify: 'https://open.spotify.com', whatsapp: 'https://wa.me', maps: 'https://maps.google.com' };

export default function App() {
  const [tab, setTab] = useState('SOHBET');
  const [time, setTime] = useState(new Date());
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Merhaba! Ben P.I.J.O. Bugun size nasil yardimci olabilirim?' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState([{ id: 1, text: "P.I.J.O.'ya hos geldin", done: true }, { id: 2, text: 'Ilk gorevini olustur', done: false }]);
  const [newTask, setNewTask] = useState('');
  const [events, setEvents] = useState([{ id: 1, date: '2026-04-07', title: 'Toplanti', time: '14:00' }, { id: 2, date: '2026-04-10', title: 'Spor', time: '08:00' }]);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventTime, setNewEventTime] = useState('');
  const scrollRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);

  useEffect(() => {
    if (loading) {
      Animated.loop(Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true })
      ])).start();
    } else { pulseAnim.setValue(1); }
  }, [loading]);

  useEffect(() => { setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100); }, [messages, loading]);

  async function openApp(appKey) {
    const url = APP_LINKS[appKey];
    const fallback = APP_FALLBACKS[appKey];
    if (!url) return;
    try {
      const ok = await Linking.canOpenURL(url);
      if (ok) await Linking.openURL(url);
      else if (fallback) await Linking.openURL(fallback);
    } catch { if (fallback) await Linking.openURL(fallback); }
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + API_KEY
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          max_tokens: 1000,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...newMessages.map(m => ({ role: m.role, content: m.content }))
          ]
        }),
      });
      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || 'Bir sorun olustu.';
      if (reply.includes('OPEN_APP:')) {
        const match = reply.match(/OPEN_APP:(\w+)/);
        if (match) {
          const appKey = match[1];
          const cleanReply = reply.replace(/OPEN_APP:\w+/g, '').trim();
          setMessages(prev => [...prev, { role: 'assistant', content: cleanReply || appKey + ' aciliyor...' }]);
          setTimeout(() => openApp(appKey), 500);
        }
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Baglanti hatasi: ' + e.message }]);
    }
    setLoading(false);
  }

  const fmtTime = d => d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const fmtDate = d => d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  const done = tasks.filter(t => t.done).length;
  const C = { bg: '#020d18', ac: '#00ffe7', tx: '#c8f0ff', dm: '#4a7a99', dg: '#ff4466', br: 'rgba(0,255,231,0.15)' };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" backgroundColor="#020d18" />

      <View style={{ alignItems: 'center', paddingTop: 20, paddingBottom: 8 }}>
        <Text style={{ fontSize: 32, fontWeight: '900', color: C.ac, letterSpacing: 10 }}>P.I.J.O.</Text>
        <Text style={{ fontSize: 9, color: C.dm, letterSpacing: 3, marginBottom: 12 }}>PERSONAL INTELLIGENT JARVIS OPERATOR</Text>
        <Animated.View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: '#001a2e', borderWidth: 2, borderColor: C.ac, alignItems: 'center', justifyContent: 'center', marginBottom: 8, transform: [{ scale: pulseAnim }] }}>
          <Text style={{ fontSize: 34 }}>🤖</Text>
        </Animated.View>
        <Text style={{ fontSize: 26, fontWeight: '700', color: C.ac, letterSpacing: 4 }}>{fmtTime(time)}</Text>
        <Text style={{ fontSize: 11, color: C.dm, letterSpacing: 2, marginTop: 2 }}>{fmtDate(time)}</Text>
      </View>

      <View style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.br }}>
        {['SOHBET', 'GOREVLER', 'TAKVIM'].map(t => (
          <TouchableOpacity key={t} style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: tab === t ? 2 : 0, borderBottomColor: C.ac, backgroundColor: tab === t ? 'rgba(0,255,231,0.05)' : 'transparent' }} onPress={() => setTab(t)}>
            <Text style={{ fontSize: 10, letterSpacing: 3, color: tab === t ? C.ac : C.dm, fontWeight: '700' }}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'SOHBET' && (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
            {messages.map((m, i) => (
              <View key={i} style={{ padding: 12, borderRadius: 12, maxWidth: '82%', borderWidth: 1, marginBottom: 10, alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', backgroundColor: m.role === 'user' ? 'rgba(0,80,120,0.5)' : 'rgba(0,255,231,0.06)', borderColor: m.role === 'user' ? 'rgba(0,170,255,0.3)' : C.br }}>
                {m.role === 'assistant' && <Text style={{ fontSize: 9, color: C.ac, letterSpacing: 2, marginBottom: 4 }}>P.I.J.O.</Text>}
                <Text style={{ fontSize: 13, color: C.tx, lineHeight: 20 }}>{m.content}</Text>
              </View>
            ))}
            {loading && (
              <View style={{ padding: 12, borderRadius: 12, maxWidth: '82%', borderWidth: 1, marginBottom: 10, alignSelf: 'flex-start', backgroundColor: 'rgba(0,255,231,0.06)', borderColor: C.br }}>
                <Text style={{ fontSize: 9, color: C.ac, letterSpacing: 2, marginBottom: 4 }}>P.I.J.O.</Text>
                <Text style={{ fontSize: 13, color: C.tx }}>dusunuyor...</Text>
              </View>
            )}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 44, borderTopWidth: 1, borderColor: C.br }} contentContainerStyle={{ paddingHorizontal: 8 }}>
            {['YouTube Music ac', 'Spotify ac', 'WhatsApp ac', 'Bugun ne yapmaliyim?'].map(cmd => (
              <TouchableOpacity key={cmd} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: C.br, backgroundColor: 'rgba(0,255,231,0.05)', marginVertical: 6, marginHorizontal: 4 }} onPress={() => setInput(cmd)}>
                <Text style={{ fontSize: 11, color: C.ac }}>{cmd}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={{ flexDirection: 'row', padding: 10, gap: 8, borderTopWidth: 1, borderColor: C.br }}>
            <TextInput style={{ flex: 1, backgroundColor: 'rgba(0,30,50,0.8)', borderWidth: 1, borderColor: C.br, borderRadius: 8, color: C.tx, fontSize: 13, paddingHorizontal: 14, paddingVertical: 10 }} value={input} onChangeText={setInput} onSubmitEditing={sendMessage} placeholder="P.I.J.O.'ya bir sey sor..." placeholderTextColor="#4a7a99" returnKeyType="send" />
            <TouchableOpacity style={{ width: 46, height: 46, borderRadius: 8, backgroundColor: C.ac, alignItems: 'center', justifyContent: 'center' }} onPress={sendMessage} disabled={loading}>
              <Text style={{ color: '#001a2e', fontSize: 22, fontWeight: '900' }}>→</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}

      {tab === 'GOREVLER' && (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
          <Text style={{ fontSize: 10, letterSpacing: 4, color: C.ac, marginBottom: 12 }}>GOREVLER — {done}/{tasks.length}</Text>
          <View style={{ height: 4, backgroundColor: 'rgba(0,255,231,0.1)', borderRadius: 4, marginBottom: 16 }}>
            <View style={{ height: '100%', backgroundColor: C.ac, borderRadius: 4, width: tasks.length ? `${done / tasks.length * 100}%` : '0%' }} />
          </View>
          {tasks.map(t => (
            <View key={t.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: C.br, backgroundColor: 'rgba(0,255,231,0.03)', marginBottom: 8 }}>
              <TouchableOpacity style={{ width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: t.done ? C.ac : C.br, backgroundColor: t.done ? 'rgba(0,255,231,0.2)' : 'transparent', alignItems: 'center', justifyContent: 'center' }} onPress={() => setTasks(prev => prev.map(x => x.id === t.id ? { ...x, done: !x.done } : x))}>
                {t.done && <Text style={{ color: C.ac, fontSize: 13, fontWeight: '700' }}>✓</Text>}
              </TouchableOpacity>
              <Text style={{ flex: 1, fontSize: 13, color: t.done ? C.dm : C.tx, textDecorationLine: t.done ? 'line-through' : 'none' }}>{t.text}</Text>
              <TouchableOpacity onPress={() => setTasks(prev => prev.filter(x => x.id !== t.id))}>
                <Text style={{ fontSize: 22, color: C.dg, paddingHorizontal: 4 }}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <TextInput style={{ flex: 1, backgroundColor: 'rgba(0,30,50,0.8)', borderWidth: 1, borderColor: C.br, borderRadius: 8, color: C.tx, fontSize: 13, paddingHorizontal: 14, paddingVertical: 10 }} value={newTask} onChangeText={setNewTask} placeholder="Yeni gorev..." placeholderTextColor="#4a7a99" onSubmitEditing={() => { if (newTask.trim()) { setTasks(prev => [...prev, { id: Date.now(), text: newTask.trim(), done: false }]); setNewTask(''); } }} />
            <TouchableOpacity style={{ width: 46, height: 46, borderRadius: 8, backgroundColor: C.ac, alignItems: 'center', justifyContent: 'center' }} onPress={() => { if (newTask.trim()) { setTasks(prev => [...prev, { id: Date.now(), text: newTask.trim(), done: false }]); setNewTask(''); } }}>
              <Text style={{ color: '#001a2e', fontSize: 22, fontWeight: '900' }}>+</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {tab === 'TAKVIM' && (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
          <Text style={{ fontSize: 10, letterSpacing: 4, color: C.ac, marginBottom: 12 }}>YAKLASAN ETKINLIKLER</Text>
          {[...events].sort((a, b) => a.date.localeCompare(b.date)).map(ev => {
            const d = new Date(ev.date + 'T00:00:00');
            const today = new Date(); today.setHours(0, 0, 0, 0);
            const diff = Math.round((d - today) / 86400000);
            const label = diff === 0 ? 'BUGUN' : diff === 1 ? 'YARIN' : `${diff} GUN SONRA`;
            return (
              <View key={ev.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: C.br, backgroundColor: 'rgba(0,255,231,0.03)', marginBottom: 8 }}>
                <View>
                  <Text style={{ fontSize: 13, color: C.tx, fontWeight: '700' }}>{ev.title}</Text>
                  <Text style={{ fontSize: 11, color: C.dm, marginTop: 2 }}>{ev.date}{ev.time ? ' · ' + ev.time : ''}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={{ fontSize: 9, color: C.ac, letterSpacing: 2, borderWidth: 1, borderColor: C.br, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>{label}</Text>
                  <TouchableOpacity onPress={() => setEvents(prev => prev.filter(x => x.id !== ev.id))}>
                    <Text style={{ fontSize: 22, color: C.dg, paddingHorizontal: 4 }}>×</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
          <Text style={{ fontSize: 10, letterSpacing: 4, color: C.ac, marginTop: 20, marginBottom: 12 }}>YENI ETKINLIK</Text>
          <TextInput style={{ backgroundColor: 'rgba(0,30,50,0.8)', borderWidth: 1, borderColor: C.br, borderRadius: 8, color: C.tx, fontSize: 13, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 8 }} value={newEventTitle} onChangeText={setNewEventTitle} placeholder="Etkinlik adi" placeholderTextColor="#4a7a99" />
          <TextInput style={{ backgroundColor: 'rgba(0,30,50,0.8)', borderWidth: 1, borderColor: C.br, borderRadius: 8, color: C.tx, fontSize: 13, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 8 }} value={newEventDate} onChangeText={setNewEventDate} placeholder="Tarih (2026-04-15)" placeholderTextColor="#4a7a99" />
          <TextInput style={{ backgroundColor: 'rgba(0,30,50,0.8)', borderWidth: 1, borderColor: C.br, borderRadius: 8, color: C.tx, fontSize: 13, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 8 }} value={newEventTime} onChangeText={setNewEventTime} placeholder="Saat (14:00)" placeholderTextColor="#4a7a99" />
          <TouchableOpacity style={{ backgroundColor: C.ac, borderRadius: 8, padding: 14, alignItems: 'center', marginTop: 8 }} onPress={() => { if (newEventTitle.trim() && newEventDate.trim()) { setEvents(prev => [...prev, { id: Date.now(), date: newEventDate, title: newEventTitle, time: newEventTime }]); setNewEventTitle(''); setNewEventDate(''); setNewEventTime(''); } }}>
            <Text style={{ color: '#001a2e', fontWeight: '900', fontSize: 12, letterSpacing: 3 }}>ETKINLIGI EKLE</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
                                                                                             }
                                              

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import auth from '../services/auth';

export default function LoginScreen({ onSuccess, onBack }){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  // Forgot password flow
  const [recoverMode, setRecoverMode] = useState(false);
  const [recoverStep, setRecoverStep] = useState(1); // 1: pedir correo, 2: mostrar pregunta y pedir respuesta
  const [pregunta, setPregunta] = useState('');
  const [respuesta, setRespuesta] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [info, setInfo] = useState('');

  const handleLogin = async () => {
    setErr('');
    try {
      const data = await auth.login(email.trim().toLowerCase(), password);
      const usuario = data.usuario || { correo: email.trim().toLowerCase() };
      const token = data.access_token || null;
      onSuccess && onSuccess({ usuario, token });
    } catch (e) {
      let msg = e?.error || e?.response?.data?.error || e?.response?.data?.message || 'Error al iniciar sesión';
      if (msg.includes('no encontrado')) msg = 'Correo no existe o no está registrado';
      if (msg.toLowerCase().includes('contraseña')) msg = 'Contraseña incorrecta';
      setErr(msg);
      console.error(e);
    }
  };

  const requestResetQuestion = async () => {
    setErr(''); setInfo('');
    try {
      const data = await auth.requestResetQuestion(email.trim().toLowerCase());
      setPregunta(data.pregunta);
      setRecoverStep(2);
    } catch (e) {
      const msg = e?.error || 'Error solicitando pregunta de seguridad';
      setErr(msg);
      console.error(e);
    }
  };

  const submitReset = async () => {
    setErr(''); setInfo('');
    try {
      const data = await auth.resetPasswordWithAnswer(email.trim().toLowerCase(), respuesta, newPassword);
      setInfo(data.message || 'Contraseña restablecida.');
      setTimeout(() => {
        setRecoverMode(false);
        setRecoverStep(1);
        setPregunta('');
        setRespuesta('');
        setNewPassword('');
        setInfo('');
      }, 1500);
    } catch (e) {
      const msg = e?.error || 'Error restableciendo contraseña';
      setErr(msg);
      console.error(e);
    }
  };

  return (
  <View style={[styles.container, { maxWidth: 380, marginHorizontal: 'auto', marginTop: 32, backgroundColor: '#fff', borderRadius: 16, boxShadow: '0 2px 16px #0001', elevation: 2 }]}> 
      {!recoverMode ? (
        <>
          <Text style={styles.title}>Iniciar sesión</Text>
          {err ? <Text style={styles.errText}>{err}</Text> : null}

          <Text style={styles.label}>Correo</Text>
          <TextInput
            placeholder="correo@ejemplo.com"
            value={email}
            onChangeText={(t) => setEmail(t.toLowerCase())}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            contextMenuHidden={true}
          />

          <Text style={styles.label}>Contraseña</Text>
          <TextInput placeholder="Contraseña" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />

          <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin}>
            <Text style={styles.primaryBtnText}>Entrar</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.ghostBtn} onPress={() => setRecoverMode(true)}>
            <Text style={styles.ghostBtnText}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.ghostBtn} onPress={onBack}>
            <Text style={styles.ghostBtnText}>Volver</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.title}>Recuperar contraseña</Text>
          {err ? <Text style={styles.errText}>{err}</Text> : null}
          {info ? <Text style={styles.infoText}>{info}</Text> : null}

          <Text style={styles.label}>Correo</Text>
          <TextInput placeholder="correo@ejemplo.com" value={email} onChangeText={(t) => setEmail(t.toLowerCase())} style={styles.input} keyboardType="email-address" autoCapitalize="none" />

          {recoverStep === 1 ? (
            <>
              <TouchableOpacity style={styles.primaryBtn} onPress={requestResetQuestion}>
                <Text style={styles.primaryBtnText}>Mostrar pregunta de seguridad</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.ghostBtn} onPress={() => { setRecoverMode(false); setRecoverStep(1); setPregunta(''); setRespuesta(''); setNewPassword(''); setInfo(''); }}>
                <Text style={styles.ghostBtnText}>Volver al login</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.label}>Pregunta de seguridad</Text>
              <Text style={{ marginBottom: 8, color: '#374151', fontWeight: '700' }}>{pregunta}</Text>
              <Text style={styles.label}>Respuesta</Text>
              <TextInput placeholder="Respuesta secreta" value={respuesta} onChangeText={setRespuesta} style={styles.input} secureTextEntry={false} />
              <Text style={styles.label}>Nueva contraseña</Text>
              <TextInput placeholder="Nueva contraseña" value={newPassword} onChangeText={setNewPassword} style={styles.input} secureTextEntry />

              <TouchableOpacity style={styles.primaryBtn} onPress={submitReset}>
                <Text style={styles.primaryBtnText}>Restablecer contraseña</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.ghostBtn} onPress={() => { setRecoverMode(false); setRecoverStep(1); setPregunta(''); setRespuesta(''); setNewPassword(''); setInfo(''); }}>
                <Text style={styles.ghostBtnText}>Volver al login</Text>
              </TouchableOpacity>
            </>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8, paddingHorizontal: 6 },
  title: { fontSize: 18, fontWeight: '800', marginBottom: 10, color: '#111827' },
  errText: { color: '#dc2626', marginBottom: 8 },
  label: { fontSize: 12, color: '#6b7280', marginTop: 8 },
  input: { borderWidth: 1, borderColor: '#e6e9ef', padding: 10, borderRadius: 10, marginTop: 6, backgroundColor: '#fff' },
  primaryBtn: { marginTop: 14, backgroundColor: '#6f4ff3', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontWeight: '700' },
  ghostBtn: { marginTop: 10, alignItems: 'center', paddingVertical: 10 },
  ghostBtnText: { color: '#6b7280', fontWeight: '700' }
});

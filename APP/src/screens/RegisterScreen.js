import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import auth from '../services/auth';

export default function RegisterScreen({ onSuccess, onBack }){
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pregunta, setPregunta] = useState('');
  const [respuesta, setRespuesta] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [err, setErr] = useState('');
  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });

  const validatePassword = (pwd) => {
    return {
      length: pwd.length >= 8,
      upper: /[A-Z]/.test(pwd),
      lower: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[^A-Za-z0-9]/.test(pwd)
    };
  };

  // Feedback progresivo
  const getPasswordFeedback = (pwd) => {
    const checks = validatePassword(pwd);
    if (!checks.length) return 'Mínimo 8 caracteres';
    if (!checks.upper) return 'Al menos una mayúscula';
    if (!checks.lower) return 'Al menos una minúscula';
    if (!checks.number) return 'Al menos un número';
    if (!checks.special) return 'Al menos un caracter especial';
    return '';
  };

  const handlePasswordChange = (pwd) => {
    setPassword(pwd);
    setPasswordChecks(validatePassword(pwd));
  };

  const handleRegister = async () => {
    setErr('');
    // Validaciones
    if (!name || !email || !password || !pregunta || !respuesta || !confirmPassword) {
      setErr('Todos los campos son requeridos');
      return;
    }
    if (email !== email.trim().toLowerCase()) {
      setErr('El correo debe estar en minúsculas y sin espacios');
      return;
    }
    if (password !== confirmPassword) {
      setErr('Las contraseñas no coinciden');
      return;
    }
    const checks = validatePassword(password);
    if (!checks.length || !checks.upper || !checks.lower || !checks.number || !checks.special) {
      setErr('La contraseña no cumple con los requisitos');
      return;
    }
    try {
      const data = await auth.register(name, email.trim().toLowerCase(), password, pregunta, respuesta);
      const usuario = data.usuario || { correo: email.trim().toLowerCase(), username: name, pregunta };
      const token = data.access_token || null;
      onSuccess && onSuccess({ usuario, token });
      return;
    } catch (e) {
      setErr(e?.error || 'Error al registrar');
      console.error(e);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Crear cuenta</Text>
      {err ? <Text style={styles.errText}>{err}</Text> : null}

      <Text style={styles.label}>Nombre</Text>
      <TextInput placeholder="Nombre" value={name} onChangeText={setName} style={styles.input} />

      <Text style={styles.label}>Correo</Text>
      <TextInput
        placeholder="correo@ejemplo.com"
        value={email}
        onChangeText={(t) => setEmail(t.toLowerCase())}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
        contextMenuHidden={true}
        editable={true}
        selectTextOnFocus={false}
        onPaste={(e) => e.preventDefault && e.preventDefault()}
        onCopy={(e) => e.preventDefault && e.preventDefault()}
      />

      <Text style={styles.label}>Contraseña</Text>
      <View style={{ position: 'relative' }}>
        <TextInput
          placeholder="Contraseña"
          value={password}
          onChangeText={handlePasswordChange}
          style={[styles.input, { paddingRight: 40 }]}
          secureTextEntry={!showPassword}
          contextMenuHidden={true}
          onPaste={(e) => e.preventDefault && e.preventDefault()}
          onCopy={(e) => e.preventDefault && e.preventDefault()}
        />
        <TouchableOpacity
          style={{ position: 'absolute', right: 10, top: 18 }}
          onPress={() => setShowPassword((v) => !v)}
        >
          <Text style={{ fontSize: 16, color: '#6b7280' }}>{showPassword ? '�️' : '�'}</Text>
        </TouchableOpacity>
      </View>
      <View style={{ marginTop: 6, marginBottom: 2 }}>
        {getPasswordFeedback(password) ? (
          <Text style={{ color: '#dc2626' }}>{getPasswordFeedback(password)}</Text>
        ) : (
          <Text style={{ color: '#16a34a' }}>✔ Contraseña segura</Text>
        )}
      </View>

      <Text style={styles.label}>Confirmar contraseña</Text>
      <View style={{ position: 'relative' }}>
        <TextInput
          placeholder="Repite la contraseña"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          style={[styles.input, { paddingRight: 40 }]}
          secureTextEntry={!showConfirm}
          contextMenuHidden={true}
          onPaste={(e) => e.preventDefault && e.preventDefault()}
          onCopy={(e) => e.preventDefault && e.preventDefault()}
        />
        <TouchableOpacity
          style={{ position: 'absolute', right: 10, top: 18 }}
          onPress={() => setShowConfirm((v) => !v)}
        >
          <Text style={{ fontSize: 16, color: '#6b7280' }}>{showConfirm ? '�️' : '�'}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Pregunta de seguridad</Text>
      <TextInput placeholder="Ej: ¿Nombre de tu primera mascota?" value={pregunta} onChangeText={setPregunta} style={styles.input} />

      <Text style={styles.label}>Respuesta</Text>
      <TextInput placeholder="Respuesta secreta" value={respuesta} onChangeText={setRespuesta} style={styles.input} secureTextEntry={false} />

      <TouchableOpacity style={styles.primaryBtn} onPress={handleRegister}>
        <Text style={styles.primaryBtnText}>Crear cuenta</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.ghostBtn} onPress={onBack}>
        <Text style={styles.ghostBtnText}>Volver</Text>
      </TouchableOpacity>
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

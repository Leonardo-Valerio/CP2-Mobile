// --- IMPORTAÇÕES --- //
import React, { useState } from 'react';
import styled from 'styled-components/native';
import { ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Button, ButtonProps, Input, InputProps } from 'react-native-elements';
import { useAuth } from '../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import theme from '../styles/theme';
import Header from '../components/Header';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { roleConfig } from '../config/roles'; // Importando a configuração compartilhada

// --- TIPAGENS --- //
type EditProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'EditProfile'>;

// --- COMPONENTE PRINCIPAL --- //
const EditProfileScreen: React.FC = () => {
  const { user, updateUser } = useAuth();
  const navigation = useNavigation<EditProfileScreenNavigationProp>();

  // Guard Clause: Garante que o usuário existe. Se não, mostra um loader ou mensagem.
  // Isso remove a necessidade de "user?." ou "user!" no resto do componente.
  if (!user) {
    return (
      <Container>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </Container>
    );
  }
  
  // --- ESTADOS DO FORMULÁRIO --- //
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [specialty, setSpecialty] = useState(user.specialty || '');
  const [loading, setLoading] = useState(false);

  // --- LÓGICA DE SUBMISSÃO --- //
  const handleSaveProfile = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Erro', 'Nome e email são obrigatórios.');
      return;
    }

    setLoading(true);
    try {
      const updatedData = {
        ...user,
        name: name.trim(),
        email: email.trim(),
        ...(user.role === 'doctor' && { specialty: specialty.trim() }),
      };

      await updateUser(updatedData);
      await AsyncStorage.setItem('@MedicalApp:user', JSON.stringify(updatedData));

      Alert.alert('Sucesso', 'Perfil atualizado com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar o perfil.');
      console.error('Erro ao atualizar perfil:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Obtendo dados da role de forma centralizada
  const { label: roleLabel, badgeColor } = roleConfig[user.role as keyof typeof roleConfig] || roleConfig.patient;

  // --- RENDERIZAÇÃO --- //
  return (
    <Container>
      <Header />
      <StyledScrollView contentContainerStyle={{ padding: 20, flexGrow: 1 }}>
        <Title>Editar Perfil</Title>

        <FormCard>
          <Avatar source={{ uri: user.image || 'https://via.placeholder.com/150' }} />
          
          <FormInput
            label="Nome"
            value={name}
            onChangeText={setName}
            placeholder="Digite seu nome completo"
          />
          <FormInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="Digite seu email"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {user.role === 'doctor' && (
            <FormInput
              label="Especialidade"
              value={specialty}
              onChangeText={setSpecialty}
              placeholder="Digite sua especialidade médica"
            />
          )}

          <RoleBadge backgroundColor={badgeColor}>
            <RoleText>{roleLabel}</RoleText>
          </RoleBadge>
        </FormCard>
        
        <ActionsContainer>
          <SaveButton
            title="Salvar Alterações"
            onPress={handleSaveProfile}
            loading={loading}
          />
          <CancelButton
            title="Cancelar"
            onPress={() => navigation.goBack()}
            disabled={loading}
          />
        </ActionsContainer>
      </StyledScrollView>
    </Container>
  );
};

// --- COMPONENTES ESTILIZADOS --- //
const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
  justify-content: center;
`;

const StyledScrollView = styled.ScrollView`
  flex: 1;
`;

const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 20px;
  text-align: center;
`;

const FormCard = styled.View`
  background-color: ${theme.colors.white};
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
  align-items: center;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

const Avatar = styled.Image`
  width: 100px;
  height: 100px;
  border-radius: 50px;
  margin-bottom: 24px;
`;

const FormInput = styled(Input).attrs<InputProps>({
  containerStyle: {
    paddingHorizontal: 0,
    marginBottom: 15,
  },
  inputContainerStyle: {
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  labelStyle: {
    color: theme.colors.primary,
    fontWeight: 'bold',
    marginBottom: 8,
  },
})``;

const RoleBadge = styled.View<{ backgroundColor: string }>`
  background-color: ${(props) => props.backgroundColor};
  padding: 5px 15px;
  border-radius: 15px;
  margin-top: 10px;
`;

const RoleText = styled.Text`
  color: ${theme.colors.text};
  font-size: 14px;
  font-weight: 600;
`;

const ActionsContainer = styled.View`
  width: 100%;
  margin-top: auto;
`;

const BaseButton = styled(Button).attrs<ButtonProps>({
  containerStyle: { width: '100%', marginBottom: 15 },
  buttonStyle: { paddingVertical: 14, borderRadius: 8 },
  titleStyle: { fontWeight: 'bold' },
})``;

const SaveButton = styled(BaseButton).attrs({
  buttonStyle: { backgroundColor: theme.colors.success },
})``;

const CancelButton = styled(BaseButton).attrs({
  buttonStyle: { backgroundColor: theme.colors.secondary },
})``;

export default EditProfileScreen;
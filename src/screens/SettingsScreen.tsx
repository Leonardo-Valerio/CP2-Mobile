// --- IMPORTAÇÕES --- //
// Importações de bibliotecas e componentes necessários para a tela.
import React, { useState } from 'react'; // React e o hook useState para gerenciar o estado do componente.
import styled from 'styled-components/native'; // Biblioteca para estilização de componentes.
import { ScrollView, ViewStyle, Alert, Share } from 'react-native'; // Componentes nativos: ScrollView para rolagem, Alert para pop-ups de confirmação e Share para abrir a interface de compartilhamento nativa do sistema.
import { Button, ListItem, Switch, Text } from 'react-native-elements'; // Componentes de UI: Botão, Item de Lista, Switch (interruptor) e Texto.
import { useAuth } from '../contexts/AuthContext'; // Hook para acessar o contexto de autenticação (usuário logado, função signOut).
import { useNavigation, useFocusEffect } from '@react-navigation/native'; // Hooks para navegação e para executar efeitos quando a tela está em foco.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação.
import { RootStackParamList } from '../types/navigation'; // Tipagem das rotas de navegação da aplicação.
import theme from '../styles/theme'; // Objeto com as cores e estilos padrão da aplicação.
import Header from '../components/Header'; // Componente de cabeçalho reutilizável.
import { storageService } from '../services/storage'; // Serviço para interagir com o armazenamento local (configurações, cache, etc.).

// --- TIPAGENS --- //

// Define a tipagem para as propriedades de navegação específicas desta tela.
type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Settings'>;
};

// Interface que define a estrutura do objeto de configurações do aplicativo.
interface AppSettings {
  notifications: boolean;
  autoBackup: boolean;
  theme: 'light' | 'dark';
  language: string;
}

// --- COMPONENTE PRINCIPAL --- //

const SettingsScreen: React.FC = () => {
  // --- HOOKS E ESTADOS --- //
  const { user, signOut } = useAuth(); // Obtém dados do usuário e a função de logout.
  const navigation = useNavigation<SettingsScreenProps['navigation']>(); // Obtém o objeto de navegação.

  // Estados para gerenciar as configurações, o carregamento e as informações de armazenamento.
  const [settings, setSettings] = useState<AppSettings>({ // Armazena as configurações atuais do app.
    notifications: true,
    autoBackup: true,
    theme: 'light',
    language: 'pt-BR',
  });
  const [loading, setLoading] = useState(true); // Controla o indicador de carregamento.
  const [storageInfo, setStorageInfo] = useState<any>(null); // Armazena informações sobre o uso do armazenamento local.

  // --- FUNÇÕES DE LÓGICA --- //

  // Função para carregar as configurações e informações de armazenamento do serviço.
  const loadSettings = async () => {
    try {
      const appSettings = await storageService.getAppSettings();
      setSettings(appSettings);
      
      const info = await storageService.getStorageInfo();
      setStorageInfo(info);
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    } finally {
      setLoading(false); // Desativa o carregamento ao final.
    }
  };

  // Hook que executa a função loadSettings toda vez que a tela entra em foco.
  useFocusEffect(
    React.useCallback(() => {
      loadSettings();
    }, [])
  );

  // Função genérica para atualizar uma configuração específica.
  const updateSetting = async (key: keyof AppSettings, value: any) => {
    try {
      const updatedSettings = { ...settings, [key]: value };
      setSettings(updatedSettings); // Atualiza o estado localmente para feedback visual imediato.
      await storageService.updateAppSettings({ [key]: value }); // Persiste a alteração no armazenamento.
    } catch (error) {
      console.error('Erro ao atualizar configuração:', error);
      Alert.alert('Erro', 'Não foi possível salvar a configuração');
    }
  };

  // Função para criar um backup dos dados e usar a API de compartilhamento do sistema.
  const handleCreateBackup = async () => {
    try {
      setLoading(true);
      const backup = await storageService.createBackup(); // Gera uma string JSON com os dados.
      
      // Abre a interface de compartilhamento nativa do celular (WhatsApp, Email, etc.).
      await Share.share({
        message: backup,
        title: `Backup do App - ${new Date().toISOString().split('T')[0]}.json`,
      });
      
      Alert.alert('Sucesso', 'Backup criado e compartilhado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar backup:', error);
      Alert.alert('Erro', 'Não foi possível criar o backup');
    } finally {
      setLoading(false);
    }
  };

  // Função para limpar o cache da aplicação, com um pop-up de confirmação.
  const handleClearCache = async () => {
    Alert.alert(
      'Limpar Cache', 'Isso irá limpar o cache da aplicação. Tem certeza?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar', style: 'destructive',
          onPress: async () => {
            try {
              storageService.clearCache();
              await loadSettings(); // Recarrega as informações de armazenamento.
              Alert.alert('Sucesso', 'Cache limpo com sucesso!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível limpar o cache');
            }
          },
        },
      ]
    );
  };

  // Função para apagar TODOS os dados do app, com dupla confirmação para segurança.
  const handleClearAllData = async () => {
    Alert.alert(
      'Apagar Todos os Dados',
      'ATENÇÃO: Isso irá apagar TODOS os dados da aplicação permanentemente. Esta ação não pode ser desfeita!',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'APAGAR TUDO', style: 'destructive',
          onPress: async () => {
            // Segunda confirmação para evitar cliques acidentais.
            Alert.alert('Confirmação Final', 'Tem certeza absoluta? Todos os dados serão perdidos!',
              [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'SIM, APAGAR', style: 'destructive',
                  onPress: async () => {
                    try {
                      await storageService.clearAll();
                      Alert.alert('Concluído', 'Todos os dados foram apagados. O app será reiniciado.', [
                        { text: 'OK', onPress: () => signOut() } // Desloga o usuário, forçando um "reinicio".
                      ]);
                    } catch (error) {
                      Alert.alert('Erro', 'Não foi possível apagar os dados');
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  // Renderiza uma tela de carregamento enquanto os dados não chegam.
  if (loading) {
    return (
      <Container>
        <Header />
        <LoadingContainer>
          <LoadingText>Carregando configurações...</LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  // --- RENDERIZAÇÃO PRINCIPAL DO COMPONENTE --- //
  return (
    <Container>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Title>Configurações</Title>

        {/* Seção de Preferências do Usuário */}
        <SectionTitle>Preferências</SectionTitle>
        <SettingsCard>
          {/* Item para ativar/desativar notificações */}
          <ListItem>
            <ListItem.Content>
              <ListItem.Title>Notificações</ListItem.Title>
              <ListItem.Subtitle>Receber notificações push</ListItem.Subtitle>
            </ListItem.Content>
            <Switch
              value={settings.notifications}
              onValueChange={(value) => updateSetting('notifications', value)}
            />
          </ListItem>
          {/* Item para ativar/desativar backup automático */}
          <ListItem>
            <ListItem.Content>
              <ListItem.Title>Backup Automático</ListItem.Title>
              <ListItem.Subtitle>Criar backups automaticamente</ListItem.Subtitle>
            </ListItem.Content>
            <Switch
              value={settings.autoBackup}
              onValueChange={(value) => updateSetting('autoBackup', value)}
            />
          </ListItem>
        </SettingsCard>

        {/* Seção de Gerenciamento de Dados */}
        <SectionTitle>Dados e Armazenamento</SectionTitle>
        <SettingsCard>
          {/* Exibe informações de armazenamento se disponíveis */}
          {storageInfo && (
            <>
              <InfoItem>
                <InfoLabel>Itens no Cache:</InfoLabel>
                <InfoValue>{storageInfo.cacheSize}</InfoValue>
              </InfoItem>
              <InfoItem>
                <InfoLabel>Total de Chaves:</InfoLabel>
                <InfoValue>{storageInfo.totalKeys}</InfoValue>
              </InfoItem>
            </>
          )}
        </SettingsCard>

        {/* Botões de ação para dados */}
        <Button
          title="Criar Backup"
          onPress={handleCreateBackup}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.backupButton}
          loading={loading}
        />
        <Button
          title="Limpar Cache"
          onPress={handleClearCache}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.cacheButton}
        />

        {/* Seção de Ações Perigosas */}
        <SectionTitle>Ações Perigosas</SectionTitle>
        <Button
          title="Apagar Todos os Dados"
          onPress={handleClearAllData}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.dangerButton}
        />

        {/* Botão para voltar à tela anterior */}
        <Button
          title="Voltar"
          onPress={() => navigation.goBack()}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.buttonStyle}
        />
      </ScrollView>
    </Container>
  );
};

// --- ESTILOS --- //
const styles = {
  scrollContent: { padding: 20 },
  button: { marginBottom: 15, width: '100%' },
  buttonStyle: { backgroundColor: theme.colors.primary, paddingVertical: 12 },
  backupButton: { backgroundColor: theme.colors.success, paddingVertical: 12 },
  cacheButton: { backgroundColor: theme.colors.warning, paddingVertical: 12 },
  dangerButton: { backgroundColor: theme.colors.error, paddingVertical: 12 },
};

// --- COMPONENTES ESTILIZADOS --- //
const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;
const LoadingContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
`;
const LoadingText = styled.Text`
  font-size: 16px;
  color: ${theme.colors.text};
`;
const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 20px;
  text-align: center;
`;
const SectionTitle = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 10px;
  margin-top: 20px;
`;
const SettingsCard = styled.View`
  background-color: ${theme.colors.white};
  border-radius: 8px;
  margin-bottom: 15px;
  border-width: 1px;
  border-color: ${theme.colors.border};
  overflow: hidden; /* Garante que o ListItem não vaze do border-radius */
`;
const InfoItem = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom-width: 1px;
  border-bottom-color: ${theme.colors.border};
`;
const InfoLabel = styled.Text`
  font-size: 16px;
  color: ${theme.colors.text};
`;
const InfoValue = styled.Text`
  font-size: 16px;
  font-weight: bold;
  color: ${theme.colors.primary};
`;

// Exporta o componente para ser usado no sistema de navegação.
export default SettingsScreen;
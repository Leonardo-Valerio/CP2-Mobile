// --- IMPORTAÇÕES --- //
// Importações de bibliotecas e componentes necessários para a tela.
import React, { useState } from 'react'; // React e o hook useState para gerenciar o estado do componente.
import styled from 'styled-components/native'; // Biblioteca para estilização de componentes.
import { ScrollView, ViewStyle, Alert } from 'react-native'; // Componente de rolagem, tipo de estilo e a API de Alerta para pop-ups de confirmação.
import { Button, ListItem, Badge } from 'react-native-elements'; // Componentes de UI: Botão, Item de Lista e Badge (selo/notificador).
import { useAuth } from '../contexts/AuthContext'; // Hook para acessar o contexto de autenticação (dados do usuário logado).
import { useNavigation, useFocusEffect } from '@react-navigation/native'; // Hooks para navegação e para executar efeitos quando a tela está em foco.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação.
import { RootStackParamList } from '../types/navigation'; // Tipagem das rotas de navegação da aplicação.
import theme from '../styles/theme'; // Objeto com as cores e estilos padrão da aplicação.
import Header from '../components/Header'; // Componente de cabeçalho reutilizável.
import { notificationService, Notification } from '../services/notifications'; // Serviço e tipo para gerenciar notificações.

// --- TIPAGENS --- //

// Define a tipagem para as propriedades de navegação específicas desta tela.
type NotificationsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Notifications'>;
};

// --- COMPONENTE PRINCIPAL --- //

const NotificationsScreen: React.FC = () => {
  // --- HOOKS E ESTADOS --- //
  const { user } = useAuth(); // Obtém os dados do usuário logado.
  const navigation = useNavigation<NotificationsScreenProps['navigation']>(); // Obtém o objeto de navegação.

  // Estados para gerenciar a lista de notificações e o indicador de carregamento.
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  // --- FUNÇÕES DE LÓGICA --- //

  // Função para carregar as notificações do usuário logado.
  const loadNotifications = async () => {
    if (!user?.id) return; // Não faz nada se não houver um usuário logado.
    
    try {
      const userNotifications = await notificationService.getNotifications(user.id);
      setNotifications(userNotifications); // Atualiza o estado com as notificações recebidas.
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
    } finally {
      setLoading(false); // Desativa o indicador de carregamento.
    }
  };

  // Hook que executa a função loadNotifications toda vez que a tela entra em foco.
  useFocusEffect(
    React.useCallback(() => {
      loadNotifications();
    }, [user?.id]) // A dependência [user?.id] garante que a função seja recriada se o usuário mudar.
  );

  // Função para marcar uma notificação específica como lida.
  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      loadNotifications(); // Recarrega a lista para refletir a mudança.
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
    }
  };

  // Função para marcar todas as notificações do usuário como lidas.
  const handleMarkAllAsRead = async () => {
    if (!user?.id) return;
    
    try {
      await notificationService.markAllAsRead(user.id);
      loadNotifications(); // Recarrega a lista.
    } catch (error)      console.error('Erro ao marcar todas como lidas:', error);
    }
  };

  // Função para excluir uma notificação, com um pop-up de confirmação.
  const handleDeleteNotification = async (notificationId: string) => {
    Alert.alert(
      'Excluir Notificação',
      'Tem certeza que deseja excluir esta notificação?',
      [
        { text: 'Cancelar', style: 'cancel' }, // Botão de cancelar.
        {
          text: 'Excluir',
          style: 'destructive', // Estilo destrutivo (vermelho no iOS).
          onPress: async () => {
            try {
              await notificationService.deleteNotification(notificationId);
              loadNotifications(); // Recarrega a lista após a exclusão.
            } catch (error) {
              console.error('Erro ao excluir notificação:', error);
            }
          },
        },
      ]
    );
  };

  // --- FUNÇÕES AUXILIARES --- //

  // Função que retorna um ícone (emoji) com base no tipo da notificação.
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'appointment_confirmed':
        return '✅';
      case 'appointment_cancelled':
        return '❌';
      case 'appointment_reminder':
        return '⏰';
      default:
        return '📩';
    }
  };

  // Função para formatar a data da notificação para um formato legível (dd/mm/aaaa hh:mm).
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Calcula a quantidade de notificações não lidas.
  const unreadCount = notifications.filter(n => !n.read).length;

  // --- RENDERIZAÇÃO DO COMPONENTE (JSX) --- //
  return (
    // Container principal que ocupa toda a tela.
    <Container>
      {/* Componente de cabeçalho, exibido no topo da tela. */}
      <Header />
      {/* Container que permite a rolagem do conteúdo. */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Container para o título e o contador de notificações não lidas. */}
        <TitleContainer>
          <Title>Notificações</Title>
          {/* Exibe o contador (Badge) apenas se houver notificações não lidas. */}
          {unreadCount > 0 && (
            <Badge
              value={unreadCount}
              status="error"
              containerStyle={styles.badge}
            />
          )}
        </TitleContainer>

        {/* Botão "Marcar todas como lidas", visível apenas se houver notificações não lidas. */}
        {unreadCount > 0 && (
          <Button
            title="Marcar todas como lidas"
            onPress={handleMarkAllAsRead}
            containerStyle={styles.markAllButton as ViewStyle}
            buttonStyle={styles.markAllButtonStyle}
          />
        )}

        {/* Botão para retornar à tela anterior. */}
        <Button
          title="Voltar"
          onPress={() => navigation.goBack()}
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.buttonStyle}
        />

        {/* Renderização condicional baseada no estado de carregamento e na existência de notificações. */}
        {loading ? (
          <LoadingText>Carregando notificações...</LoadingText>
        ) : notifications.length === 0 ? (
          // Exibe uma mensagem se não houver notificações.
          <EmptyContainer>
            <EmptyText>Nenhuma notificação encontrada</EmptyText>
          </EmptyContainer>
        ) : (
          // Mapeia a lista de notificações para renderizar um card para cada uma.
          notifications.map((notification) => (
            // Card individual para cada notificação, com estilo diferente se já foi lida.
            <NotificationCard key={notification.id} isRead={notification.read}>
              <ListItem
                // Um toque curto marca a notificação como lida (se não estiver lida).
                onPress={() => !notification.read && handleMarkAsRead(notification.id)}
                // Um toque longo abre o alerta para excluir a notificação.
                onLongPress={() => handleDeleteNotification(notification.id)}
              >
                {/* Ícone (emoji) da notificação. */}
                <NotificationIcon>{getNotificationIcon(notification.type)}</NotificationIcon>
                {/* Conteúdo da notificação. */}
                <ListItem.Content>
                  {/* Cabeçalho com o título e o indicador de não lida. */}
                  <NotificationHeader>
                    <ListItem.Title style={styles.title}>
                      {notification.title}
                    </ListItem.Title>
                    {/* Exibe um ponto vermelho se a notificação não foi lida. */}
                    {!notification.read && <UnreadDot />}
                  </NotificationHeader>
                  {/* Mensagem da notificação. */}
                  <ListItem.Subtitle style={styles.message}>
                    {notification.message}
                  </ListItem.Subtitle>
                  {/* Data e hora da notificação. */}
                  <DateText>{formatDate(notification.createdAt)}</DateText>
                </ListItem.Content>
              </ListItem>
            </NotificationCard>
          ))
        )}
      </ScrollView>
    </Container>
  );
};

// --- ESTILOS --- //
// Objeto de estilos para componentes que não são styled-components.
const styles = {
  scrollContent: { padding: 20 },
  badge: { marginLeft: 8 },
  markAllButton: { marginBottom: 15, width: '100%' },
  markAllButtonStyle: { backgroundColor: theme.colors.success, paddingVertical: 10 },
  button: { marginBottom: 20, width: '100%' },
  buttonStyle: { backgroundColor: theme.colors.primary, paddingVertical: 12 },
  title: { fontSize: 16, fontWeight: 'bold', color: theme.colors.text },
  message: { fontSize: 14, color: theme.colors.text, marginTop: 4, lineHeight: 20 },
};

// --- COMPONENTES ESTILIZADOS --- //
// Container principal da tela.
const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;

// Container para o título da página e o contador.
const TitleContainer = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
`;

// Título principal da tela.
const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  text-align: center;
`;

// Texto exibido durante o carregamento.
const LoadingText = styled.Text`
  text-align: center;
  color: ${theme.colors.text};
  font-size: 16px;
  margin-top: 20px;
`;

// Container para a mensagem de lista vazia.
const EmptyContainer = styled.View`
  align-items: center;
  margin-top: 40px;
`;

// Texto exibido quando a lista de notificações está vazia.
const EmptyText = styled.Text`
  text-align: center;
  color: ${theme.colors.text};
  font-size: 16px;
  opacity: 0.7;
`;

// Card de notificação, com cor de fundo e borda que mudam se a notificação foi lida.
const NotificationCard = styled.View<{ isRead: boolean }>`
  background-color: ${(props) => props.isRead ? theme.colors.white : theme.colors.primary + '10'};
  border-radius: 8px;
  margin-bottom: 8px;
  border-width: 1px;
  border-color: ${(props) => props.isRead ? theme.colors.border : theme.colors.primary + '30'};
`;

// Estilo para o ícone (emoji) da notificação.
const NotificationIcon = styled.Text`
  font-size: 20px;
  margin-right: 8px;
`;

// Cabeçalho dentro do card para alinhar o título e o ponto de não lida.
const NotificationHeader = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  width: 100%;
`;

// Ponto vermelho que indica que a notificação não foi lida.
const UnreadDot = styled.View`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background-color: ${theme.colors.error};
  margin-left: 8px;
`;

// Texto para a data da notificação.
const DateText = styled.Text`
  font-size: 12px;
  color: ${theme.colors.text};
  opacity: 0.6;
  margin-top: 4px;
`;

// Exporta o componente para ser usado no sistema de navegação.
export default NotificationsScreen;
// --- IMPORTAÇÕES --- //
// Importações de bibliotecas e componentes necessários para a tela.
import React, from 'react'; // React e o hook useState para gerenciar o estado do componente.
import styled from 'styled-components/native'; // Biblioteca para estilização de componentes (CSS-in-JS).
import { ScrollView, ViewStyle } from 'react-native'; // Componente para permitir rolagem e tipo para estilos.
import { Button, Input } from 'react-native-elements'; // Componentes de UI da biblioteca react-native-elements (botão e campo de texto).
import { useAuth } from '../contexts/AuthContext'; // Hook para acessar o contexto de autenticação (dados do usuário logado).
import { useNavigation } from '@react-navigation/native'; // Hook para acessar o objeto de navegação e mudar de tela.
import { NativeStackNavigationProp } from '@react-navigation/native-stack'; // Tipagem para a propriedade de navegação.
import { RootStackParamList } from '../types/navigation'; // Tipagem das rotas de navegação da aplicação.
import theme from '../styles/theme'; // Objeto com as cores e estilos padrão do app.
import Header from '../components/Header'; // Componente de cabeçalho reutilizável.
import DoctorList from '../components/DoctorList'; // Componente que renderiza a lista de médicos selecionáveis.
import TimeSlotList from '../components/TimeSlotList'; // Componente que renderiza a lista de horários disponíveis.
import { notificationService } from '../services/notifications'; // Serviço para enviar notificações.
import AsyncStorage from '@react-native-async-storage/async-storage'; // Biblioteca para armazenamento local de dados no dispositivo.


// --- TIPAGENS --- //

// Define a tipagem para as propriedades de navegação específicas desta tela.
type CreateAppointmentScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CreateAppointment'>;
};

// Interface que define a estrutura de um objeto de agendamento (consulta).
interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  specialty: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

// Interface que define a estrutura de um objeto de médico.
interface Doctor {
  id: string;
  name: string;
  specialty: string;
  image: string;
}

// --- DADOS MOCKADOS (SIMULADOS) --- //
// Uma lista estática de médicos disponíveis para o agendamento. Em uma aplicação real,
// estes dados viriam de uma API.
const availableDoctors: Doctor[] = [
  {
    id: '1',
    name: 'Dr. João Silva',
    specialty: 'Cardiologia',
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: '2',
    name: 'Dra. Maria Santos',
    specialty: 'Pediatria',
    image: 'https://randomuser.me/api/portraits/women/1.jpg',
  },
  {
    id: '3',
    name: 'Dr. Pedro Oliveira',
    specialty: 'Ortopedia',
    image: 'https://randomuser.me/api/portraits/men/2.jpg',
  },
  {
    id: '4',
    name: 'Dra. Ana Costa',
    specialty: 'Dermatologia',
    image: 'https://randomuser.me/api/portraits/women/2.jpg',
  },
  {
    id: '5',
    name: 'Dr. Carlos Mendes',
    specialty: 'Oftalmologia',
    image: 'https://randomuser.me/api/portraits/men/3.jpg',
  },
];

// --- COMPONENTE PRINCIPAL --- //

// Declaração do componente funcional CreateAppointmentScreen.
const CreateAppointmentScreen: React.FC = () => {
  // --- HOOKS E ESTADOS --- //
  
  // Extrai os dados do usuário logado do contexto de autenticação.
  const { user } = useAuth(); 
  // Obtém o objeto de navegação para poder navegar entre telas.
  const navigation = useNavigation<CreateAppointmentScreenProps['navigation']>();
  
  // Define os estados do componente que irão armazenar os dados do formulário.
  const [date, setDate] = useState(''); // Armazena a data digitada pelo usuário.
  const [selectedTime, setSelectedTime] = useState<string>(''); // Armazena o horário selecionado.
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null); // Armazena o médico selecionado.
  const [loading, setLoading] = useState(false); // Controla o estado de carregamento do botão "Agendar".
  const [error, setError] = useState(''); // Armazena mensagens de erro para exibir ao usuário.

  // --- FUNÇÕES DE LÓGICA --- //

  // Função assíncrona chamada quando o usuário clica no botão "Agendar".
  const handleCreateAppointment = async () => {
    try {
      setLoading(true); // Ativa o estado de carregamento.
      setError(''); // Limpa erros anteriores.

      // Validação: verifica se todos os campos foram preenchidos.
      if (!date || !selectedTime || !selectedDoctor) {
        setError('Por favor, preencha a data e selecione um médico e horário');
        return; // Interrompe a execução se a validação falhar.
      }

      // Recupera a lista de consultas já existentes no AsyncStorage.
      const storedAppointments = await AsyncStorage.getItem('@MedicalApp:appointments');
      const appointments: Appointment[] = storedAppointments ? JSON.parse(storedAppointments) : [];

      // Cria um novo objeto de consulta com os dados do formulário e do usuário.
      const newAppointment: Appointment = {
        id: Date.now().toString(), // Gera um ID único baseado no timestamp atual.
        patientId: user?.id || '',
        patientName: user?.name || '',
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        date,
        time: selectedTime,
        specialty: selectedDoctor.specialty,
        status: 'pending', // Novas consultas sempre começam como "pendentes".
      };

      // Adiciona a nova consulta à lista de consultas existentes.
      appointments.push(newAppointment);

      // Salva a lista atualizada de volta no AsyncStorage.
      await AsyncStorage.setItem('@MedicalApp:appointments', JSON.stringify(appointments));

      // Chama o serviço para notificar o médico sobre o novo agendamento.
      await notificationService.notifyNewAppointment(selectedDoctor.id, newAppointment);

      alert('Consulta agendada com sucesso!'); // Exibe um alerta de sucesso.
      navigation.goBack(); // Volta para a tela anterior.
    } catch (err) {
      // Se ocorrer um erro durante o processo, define uma mensagem de erro.
      setError('Erro ao agendar consulta. Tente novamente.');
    } finally {
      // Garante que o estado de carregamento seja desativado, independentemente de sucesso ou falha.
      setLoading(false);
    }
  };

  // --- RENDERIZAÇÃO DO COMPONENTE (JSX) --- //
  // O que é retornado aqui é o que aparece na tela do aplicativo.
  return (
    // Componente raiz que ocupa toda a tela.
    <Container>
      {/* Componente de cabeçalho, exibido no topo da tela. */}
      <Header />
      {/* Container que permite a rolagem do conteúdo do formulário. */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Título principal da tela: "Agendar Consulta". */}
        <Title>Agendar Consulta</Title>

        {/* Campo de entrada de texto para a data da consulta. */}
        <Input
          placeholder="Data (DD/MM/AAAA)"
          value={date} // O valor do campo é controlado pelo estado 'date'.
          onChangeText={setDate} // A função 'setDate' atualiza o estado quando o texto muda.
          containerStyle={styles.input}
          keyboardType="numeric" // Define o teclado como numérico.
        />

        {/* Título da seção de horários: "Selecione um Horário". */}
        <SectionTitle>Selecione um Horário</SectionTitle>
        {/* Componente que exibe uma lista de horários clicáveis. */}
        <TimeSlotList
          onSelectTime={setSelectedTime} // Função passada para o componente filho para atualizar o estado 'selectedTime'.
          selectedTime={selectedTime} // Passa o horário selecionado para o componente filho (para estilização).
        />

        {/* Título da seção de médicos: "Selecione um Médico". */}
        <SectionTitle>Selecione um Médico</SectionTitle>
        {/* Componente que exibe uma lista de médicos clicáveis. */}
        <DoctorList
          doctors={availableDoctors} // Passa a lista de médicos para o componente filho.
          onSelectDoctor={setSelectedDoctor} // Função para atualizar o estado 'selectedDoctor'.
          selectedDoctorId={selectedDoctor?.id} // Passa o ID do médico selecionado para estilização.
        />

        {/* Renderização condicional: exibe o texto de erro apenas se a variável 'error' não estiver vazia. */}
        {error ? <ErrorText>{error}</ErrorText> : null}

        {/* Botão principal para confirmar e criar o agendamento. */}
        <Button
          title="Agendar"
          onPress={handleCreateAppointment} // Chama a função de agendamento ao ser clicado.
          loading={loading} // Mostra um indicador de carregamento se 'loading' for true.
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.buttonStyle}
        />

        {/* Botão para cancelar a operação e voltar para a tela anterior. */}
        <Button
          title="Cancelar"
          onPress={() => navigation.goBack()} // Ação de clique: volta para a tela anterior.
          containerStyle={styles.button as ViewStyle}
          buttonStyle={styles.cancelButton}
        />
      </ScrollView>
    </Container>
  );
};


// --- ESTILOS --- //

// Objeto de estilos para componentes que não são styled-components (como os de react-native-elements).
const styles = {
  scrollContent: {
    padding: 20,
  },
  input: {
    marginBottom: 15,
  },
  button: {
    marginTop: 10,
    width: '100%',
  },
  buttonStyle: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
  },
  cancelButton: {
    backgroundColor: theme.colors.secondary,
    paddingVertical: 12,
  },
};

// Componentes estilizados usando a biblioteca styled-components.

// Container principal da tela.
const Container = styled.View`
  flex: 1; /* Ocupa todo o espaço disponível. */
  background-color: ${theme.colors.background}; /* Define a cor de fundo. */
`;

// Componente para o título principal da tela.
const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 20px;
  text-align: center;
`;

// Componente para títulos de seção (ex: "Selecione um Horário").
const SectionTitle = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 10px;
  margin-top: 10px;
`;

// Componente para exibir mensagens de erro do formulário.
const ErrorText = styled.Text`
  color: ${theme.colors.error}; /* Cor vermelha para indicar erro. */
  text-align: center;
  margin-bottom: 10px;
`;

// Exporta o componente para que ele possa ser usado em outras partes da aplicação.
export default CreateAppointmentScreen;
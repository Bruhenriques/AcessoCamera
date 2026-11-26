import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  Alert,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Platform,
  Modal,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { CameraView, useCameraPermissions } from 'expo-camera';


const windowWidth = Dimensions.get('window').width;
const APP_WIDTH = Math.min(windowWidth, 470);

export default function App() {
  const [imagens, setImagens] = useState([]);
  const [legenda, setLegenda] = useState('');
  const [postsPublicados, setPostsPublicados] = useState([]);

  
  const [modalCameraVisivel, setModalCameraVisivel] = useState(false);
  const [permissaoCamera, solicitarPermissaoCamera] = useCameraPermissions();
  const cameraRef = useRef(null);

  
  const tirarFoto = async () => {
    if (Platform.OS === 'web') {
      if (!permissaoCamera?.granted) {
        const res = await solicitarPermissaoCamera();
        if (!res.granted) {
          Alert.alert('Permissão negada', 'Libere o acesso à webcam nas configurações do navegador.');
          return;
        }
      }
      setModalCameraVisivel(true);
      return;
    }

    
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Você precisa permitir o acesso à câmera.');
      return;
    }

    const resultado = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setImagens((prev) => [...prev, ...resultado.assets]);
    }
  };

  
  const capturarFotoWebcam = async () => {
    if (cameraRef.current) {
      try {
        const foto = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        });
        setImagens((prev) => [...prev, { uri: foto.uri }]);
        setModalCameraVisivel(false);
      } catch (error) {
        Alert.alert('Erro', 'Não foi possível capturar a foto da webcam.');
      }
    }
  };

  
  const selecionarUmaFoto = async () => {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Você precisa permitir o acesso à galeria.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setImagens(resultado.assets);
    }
  };

  
  const selecionarVariasFotos = async () => {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Você precisa permitir o acesso à galeria.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setImagens(resultado.assets);
    }
  };

  
  const removerImagem = (uriParaRemover) => {
    setImagens((prev) => prev.filter((item) => item.uri !== uriParaRemover));
  };

  
  const simularPublicacao = () => {
    if (imagens.length === 0) {
      Alert.alert('Atenção', 'Selecione ou tire pelo menos uma foto antes de publicar.');
      return;
    }

    const novoPost = {
      id: Date.now().toString(),
      usuario: 'seu_usuario_dev',
      fotos: imagens,
      legenda: legenda.trim(),
      data: 'Agora mesmo',
    };

    setPostsPublicados([novoPost, ...postsPublicados]);
    setImagens([]);
    setLegenda('');

    if (Platform.OS === 'web') {
      window.alert('Publicado! Sua publicação foi enviada para o feed simulado abaixo.');
    } else {
      Alert.alert('Publicado!', 'Sua publicação foi enviada para o feed simulado abaixo.');
    }
  };

  return (
    <SafeAreaView style={styles.outerBackground}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      
      <View style={styles.appContainer}>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Nova publicação</Text>
          <TouchableOpacity onPress={simularPublicacao}>
            <Text style={[styles.shareButton, imagens.length === 0 && styles.shareButtonDisabled]}>
              Compartilhar
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          
          <View style={styles.createSection}>
            {imagens.length > 0 ? (
              <View style={styles.previewWrapper}>
                <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
                  {imagens.map((img, index) => (
                    <View key={img.uri + index} style={styles.imageContainer}>
                      <Image source={{ uri: img.uri }} style={styles.previewImage} />
                      <View style={styles.badgeContador}>
                        <Text style={styles.badgeText}>
                          {index + 1}/{imagens.length}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.removeBtn}
                        onPress={() => removerImagem(img.uri)}
                      >
                        <Text style={styles.removeBtnText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>
            ) : (
              <View style={styles.placeholderBox}>
                <Text style={styles.placeholderIcon}>📷</Text>
                <Text style={styles.placeholderText}>Nenhuma mídia selecionada</Text>
              </View>
            )}

            
            <View style={styles.captionContainer}>
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>EU</Text>
              </View>
              <TextInput
                style={styles.captionInput}
                placeholder="Escreva uma legenda..."
                placeholderTextColor="#8e8e8e"
                multiline
                value={legenda}
                onChangeText={setLegenda}
              />
            </View>

            
            <View style={styles.actionsContainer}>
              <TouchableOpacity style={styles.actionButton} onPress={tirarFoto}>
                <Text style={styles.actionButtonText}>📸 Usar Câmera</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={selecionarUmaFoto}>
                <Text style={styles.actionButtonText}>🖼️ 1 Foto</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton} onPress={selecionarVariasFotos}>
                <Text style={styles.actionButtonText}>📚 Várias</Text>
              </TouchableOpacity>
            </View>
          </View>

          
          {postsPublicados.length > 0 && (
            <View style={styles.feedSection}>
              <Text style={styles.feedHeader}>Feed Simulado</Text>

              {postsPublicados.map((post) => (
                <View key={post.id} style={styles.postCard}>
                  <View style={styles.postHeader}>
                    <View style={styles.avatarSmall}>
                      <Text style={styles.avatarTextSmall}>EU</Text>
                    </View>
                    <Text style={styles.postUsername}>{post.usuario}</Text>
                  </View>

                  <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
                    {post.fotos.map((foto, idx) => (
                      <View key={idx} style={styles.postImageWrapper}>
                        <Image source={{ uri: foto.uri }} style={styles.postImage} />
                        {post.fotos.length > 1 && (
                          <View style={styles.badgeContador}>
                            <Text style={styles.badgeText}>
                              {idx + 1}/{post.fotos.length}
                            </Text>
                          </View>
                        )}
                      </View>
                    ))}
                  </ScrollView>

                  <View style={styles.postIcons}>
                    <Text style={styles.iconText}>🤍   💬   ➤</Text>
                    <Text style={styles.iconText}>🔖</Text>
                  </View>

                  <View style={styles.postFooter}>
                    {post.legenda ? (
                      <Text style={styles.postCaption}>
                        <Text style={styles.postUsername}>{post.usuario} </Text>
                        {post.legenda}
                      </Text>
                    ) : null}
                    <Text style={styles.postDate}>{post.data}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>

      
      <Modal visible={modalCameraVisivel} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.cameraModalBox}>
            <View style={styles.cameraHeader}>
              <Text style={styles.cameraTitle}>Câmera do Notebook</Text>
              <TouchableOpacity onPress={() => setModalCameraVisivel(false)}>
                <Text style={styles.closeCameraText}>Cancelar</Text>
              </TouchableOpacity>
            </View>

            <CameraView
              ref={cameraRef}
              style={styles.webcamView}
              facing="front"
            />

            <View style={styles.cameraControls}>
              <TouchableOpacity style={styles.shutterButton} onPress={capturarFotoWebcam}>
                <View style={styles.shutterInner} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  outerBackground: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    alignItems: 'center', 
  },
  appContainer: {
    flex: 1,
    width: '100%',
    maxWidth: APP_WIDTH, 
    backgroundColor: '#FFFFFF',
    borderLeftWidth: Platform.OS === 'web' ? 1 : 0,
    borderRightWidth: Platform.OS === 'web' ? 1 : 0,
    borderColor: '#DBDBDB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#DBDBDB',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#262626',
  },
  shareButton: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0095F6',
  },
  shareButtonDisabled: {
    color: '#B2DFFC',
  },
  createSection: {
    borderBottomWidth: 8,
    borderBottomColor: '#EFEFEF',
    paddingBottom: 16,
  },
  previewWrapper: {
    width: APP_WIDTH,
    height: APP_WIDTH,
    backgroundColor: '#000',
  },
  imageContainer: {
    width: APP_WIDTH,
    height: APP_WIDTH,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  badgeContador: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  removeBtn: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  placeholderBox: {
    width: '100%',
    height: 220,
    backgroundColor: '#FAFAFA',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: '#DBDBDB',
  },
  placeholderIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  placeholderText: {
    color: '#8E8E8E',
    fontSize: 14,
  },
  captionContainer: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'flex-start',
    borderBottomWidth: 0.5,
    borderBottomColor: '#DBDBDB',
  },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E1306C',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  captionInput: {
    flex: 1,
    fontSize: 15,
    color: '#262626',
    minHeight: 60,
    textAlignVertical: 'top',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    paddingTop: 14,
  },
  actionButton: {
    backgroundColor: '#EFEFEF',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#262626',
  },
  feedSection: {
    paddingTop: 12,
  },
  feedHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8E8E8E',
    paddingHorizontal: 16,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  postCard: {
    marginBottom: 20,
    backgroundColor: '#FFF',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E1306C',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarTextSmall: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 11,
  },
  postUsername: {
    fontWeight: '700',
    fontSize: 14,
    color: '#262626',
  },
  postImageWrapper: {
    width: APP_WIDTH,
    height: APP_WIDTH,
    position: 'relative',
  },
  postImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  postIcons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 6,
  },
  iconText: {
    fontSize: 20,
  },
  postFooter: {
    paddingHorizontal: 14,
  },
  postCaption: {
    fontSize: 14,
    color: '#262626',
    lineHeight: 19,
  },
  postDate: {
    fontSize: 11,
    color: '#8E8E8E',
    marginTop: 4,
  },
  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraModalBox: {
    width: APP_WIDTH,
    backgroundColor: '#121212',
    borderRadius: 12,
    overflow: 'hidden',
  },
  cameraHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  cameraTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  closeCameraText: {
    color: '#FF4D4D',
    fontSize: 15,
    fontWeight: '600',
  },
  webcamView: {
    width: APP_WIDTH,
    height: APP_WIDTH,
  },
  cameraControls: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 4,
    borderColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFF',
  },
});
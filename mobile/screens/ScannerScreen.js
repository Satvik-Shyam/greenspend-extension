// screens/ScannerScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Alert,
  Animated,
  StatusBar,
  Modal,
  ScrollView,
  Image
} from 'react-native';
import { RNCamera } from 'react-native-camera';
import LinearGradient from 'react-native-linear-gradient';
import { globalStyles, colors } from '../App';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function ScannerScreen({ userStats, updateUserStats, navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [scanData, setScanData] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [productData, setProductData] = useState(null);
  const [flashOn, setFlashOn] = useState(false);
  
  const scanAnimation = useRef(new Animated.Value(0)).current;
  const cameraRef = useRef(null);

  useEffect(() => {
    // Start scan line animation
    const animateLoop = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnimation, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(scanAnimation, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    
    animateLoop();
  }, []);

  const onBarCodeRead = async (data) => {
    if (scanned) return;
    
    setScanned(true);
    setScanData(data.data);
    setIsAnalyzing(true);
    
    // Haptic feedback would go here
    
    try {
      // Simulate API call to analyze product
      const analysis = await analyzeProduct(data.data);
      setProductData(analysis);
      setShowResults(true);
      
      // Update user stats
      const updatedStats = {
        ...userStats,
        productsScanned: userStats.productsScanned + 1,
        carbonSaved: userStats.carbonSaved + analysis.carbonImpact,
        ecoScore: Math.min(10, userStats.ecoScore + 0.1)
      };
      updateUserStats(updatedStats);
      
    } catch (error) {
      Alert.alert('Error', 'Failed to analyze product. Please try again.');
      resetScanner();
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analyzeProduct = async (barcode) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock product analysis based on barcode
    const mockProducts = {
      default: {
        name: 'Scanned Product',
        brand: 'Generic Brand',
        category: 'Consumer Goods',
        price: Math.floor(Math.random() * 5000) + 500,
        sustainabilityScore: Math.floor(Math.random() * 4) + 6,
        carbonImpact: parseFloat((Math.random() * 3 + 0.5).toFixed(1)),
        ecoFeatures: ['Recyclable packaging', 'Carbon neutral shipping'],
        alternatives: 3,
        image: 'https://via.placeholder.com/200x200/4CAF50/white?text=ECO'
      }
    };
    
    return mockProducts.default;
  };

  const resetScanner = () => {
    setScanned(false);
    setScanData(null);
    setShowResults(false);
    setProductData(null);
    setIsAnalyzing(false);
  };

  const ScanOverlay = () => (
    <View style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      {/* Dark overlay */}
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)'
      }} />
      
      {/* Scan frame */}
      <View style={{
        width: 250,
        height: 250,
        borderWidth: 2,
        borderColor: colors.primary,
        borderRadius: 20,
        position: 'relative',
        backgroundColor: 'transparent'
      }}>
        {/* Corner indicators */}
        <View style={{
          position: 'absolute',
          top: -2,
          left: -2,
          width: 30,
          height: 30,
          borderTopWidth: 4,
          borderLeftWidth: 4,
          borderColor: colors.primary,
          borderTopLeftRadius: 20
        }} />
        <View style={{
          position: 'absolute',
          top: -2,
          right: -2,
          width: 30,
          height: 30,
          borderTopWidth: 4,
          borderRightWidth: 4,
          borderColor: colors.primary,
          borderTopRightRadius: 20
        }} />
        <View style={{
          position: 'absolute',
          bottom: -2,
          left: -2,
          width: 30,
          height: 30,
          borderBottomWidth: 4,
          borderLeftWidth: 4,
          borderColor: colors.primary,
          borderBottomLeftRadius: 20
        }} />
        <View style={{
          position: 'absolute',
          bottom: -2,
          right: -2,
          width: 30,
          height: 30,
          borderBottomWidth: 4,
          borderRightWidth: 4,
          borderColor: colors.primary,
          borderBottomRightRadius: 20
        }} />
        
        {/* Animated scan line */}
        <Animated.View style={{
          position: 'absolute',
          left: 10,
          right: 10,
          height: 2,
          backgroundColor: colors.primary,
          transform: [{
            translateY: scanAnimation.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 246]
            })
          }]
        }} />
      </View>
      
      {/* Instructions */}
      <View style={{
        position: 'absolute',
        bottom: 150,
        left: 20,
        right: 20,
        alignItems: 'center'
      }}>
        <Text style={{
          color: 'white',
          fontSize: 18,
          fontWeight: '600',
          textAlign: 'center',
          marginBottom: 8
        }}>
          {isAnalyzing ? 'Analyzing Product...' : 'Point camera at barcode'}
        </Text>
        <Text style={{
          color: 'rgba(255,255,255,0.8)',
          fontSize: 14,
          textAlign: 'center'
        }}>
          {isAnalyzing ? 'Getting sustainability data' : 'Make sure barcode is clearly visible'}
        </Text>
      </View>
    </View>
  );

  const ProductResultModal = () => (
    <Modal
      visible={showResults}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={globalStyles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="white" />
        
        {/* Header */}
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          style={{
            paddingTop: 50,
            paddingBottom: 20,
            paddingHorizontal: 20,
            borderBottomLeftRadius: 30,
            borderBottomRightRadius: 30,
          }}
        >
          <View style={globalStyles.row}>
            <Text style={[globalStyles.title, { color: 'white', flex: 1 }]}>
              Scan Results
            </Text>
            <TouchableOpacity
              onPress={() => {
                setShowResults(false);
                resetScanner();
              }}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Text style={{ color: 'white', fontSize: 18 }}>×</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView style={globalStyles.flex1} showsVerticalScrollIndicator={false}>
          {productData && (
            <>
              {/* Product Info */}
              <View style={[globalStyles.card, { marginTop: 20 }]}>
                <View style={globalStyles.row}>
                  <Image
                    source={{ uri: productData.image }}
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: 12,
                      marginRight: 16
                    }}
                  />
                  <View style={globalStyles.flex1}>
                    <Text style={[globalStyles.title, { fontSize: 18 }]}>
                      {productData.name}
                    </Text>
                    <Text style={globalStyles.subtitle}>
                      {productData.brand} • {productData.category}
                    </Text>
                    <Text style={[globalStyles.statValue, { fontSize: 20 }]}>
                      ₹{productData.price}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Sustainability Score */}
              <View style={globalStyles.card}>
                <Text style={[globalStyles.title, { fontSize: 18, marginBottom: 16 }]}>
                  🌱 Sustainability Analysis
                </Text>
                
                <View style={globalStyles.row}>
                  <View style={globalStyles.center}>
                    <View style={{
                      width: 80,
                      height: 80,
                      borderRadius: 40,
                      borderWidth: 4,
                      borderColor: colors.primary,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: `${colors.primary}20`
                    }}>
                      <Text style={[globalStyles.statValue, { fontSize: 24 }]}>
                        {productData.sustainabilityScore}
                      </Text>
                      <Text style={[globalStyles.statLabel, { fontSize: 12 }]}>
                        /10
                      </Text>
                    </View>
                  </View>
                  
                  <View style={[globalStyles.flex1, { marginLeft: 20 }]}>
                    <View style={globalStyles.row}>
                      <Text style={globalStyles.statLabel}>Carbon Impact:</Text>
                      <Text style={[globalStyles.statValue, { fontSize: 16 }]}>
                        {productData.carbonImpact} kg CO₂
                      </Text>
                    </View>
                    <View style={[globalStyles.row, globalStyles.mt10]}>
                      <Text style={globalStyles.statLabel}>Alternatives:</Text>
                      <Text style={[globalStyles.statValue, { fontSize: 16 }]}>
                        {productData.alternatives} found
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Eco Features */}
              <View style={globalStyles.card}>
                <Text style={[globalStyles.title, { fontSize: 18, marginBottom: 16 }]}>
                  ♻️ Eco Features
                </Text>
                {productData.ecoFeatures.map((feature, index) => (
                  <View key={index} style={[globalStyles.row, { marginBottom: 8 }]}>
                    <Text style={{ color: colors.success, marginRight: 8 }}>✓</Text>
                    <Text style={globalStyles.subtitle}>{feature}</Text>
                  </View>
                ))}
              </View>

              {/* Action Buttons */}
              <View style={{ paddingHorizontal: 20, paddingBottom: 40 }}>
                <TouchableOpacity
                  style={[globalStyles.button, globalStyles.mb10]}
                  onPress={() => {
                    setShowResults(false);
                    navigation.navigate('Alternatives');
                  }}
                >
                  <Text style={globalStyles.buttonText}>
                    🔄 Find Better Alternatives
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[globalStyles.secondaryButton, globalStyles.mb10]}
                  onPress={() => {
                    setShowResults(false);
                    resetScanner();
                  }}
                >
                  <Text style={globalStyles.secondaryButtonText}>
                    📸 Scan Another Product
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );

  return (
    <View style={globalStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor="black" />
      
      <RNCamera
        ref={cameraRef}
        style={{ flex: 1 }}
        type={RNCamera.Constants.Type.back}
        flashMode={flashOn ? RNCamera.Constants.FlashMode.torch : RNCamera.Constants.FlashMode.off}
        onBarCodeRead={onBarCodeRead}
        barCodeTypes={[RNCamera.Constants.BarCodeType.ean13, RNCamera.Constants.BarCodeType.ean8]}
        captureAudio={false}
      >
        <ScanOverlay />
        
        {/* Top Controls */}
        <View style={{
          position: 'absolute',
          top: 50,
          left: 20,
          right: 20,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: 'rgba(0,0,0,0.5)',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Text style={{ color: 'white', fontSize: 18 }}>←</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => setFlashOn(!flashOn)}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: 'rgba(0,0,0,0.5)',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Text style={{ color: flashOn ? colors.accent : 'white', fontSize: 18 }}>
              💡
            </Text>
          </TouchableOpacity>
        </View>
      </RNCamera>

      <ProductResultModal />
    </View>
  );
}
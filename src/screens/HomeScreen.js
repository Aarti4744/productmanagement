import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Modal,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { getProducts } from '../api/productApi'; 
import ProductCard from '../components/ProductCard'; 

const { width } = Dimensions.get('window');

// --- Helper Components ---
const DetailItem = ({ label, value }) => (
  <View style={styles.detailItem}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const InfoCard = ({ icon, title, text }) => (
  <View style={styles.infoCard}>
    <Text style={styles.infoIcon}>{icon}</Text>
    <View style={styles.infoContent}>
      <Text style={styles.infoTitle}>{title}</Text>
      <Text style={styles.infoText}>{text}</Text>
    </View>
  </View>
);

const HomeScreen = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1); 
  const imageScrollRef = useRef(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data.products);
      setFilteredProducts(data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    setSearch(text);
    const filtered = products.filter((item) =>
      item.title.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredProducts(filtered);
  };

  const handleProductPress = (product) => {
    setSelectedProduct(product);
    setActiveImageIndex(0);
    setQuantity(1);
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setActiveImageIndex(0);
  };

  const onImageScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const imageWidth = width; 
    const index = Math.round(scrollPosition / imageWidth);
    setActiveImageIndex(index);
  };
  
  const handleIncreaseQuantity = () => {
    if (selectedProduct && selectedProduct.stock > quantity) {
        setQuantity(prev => prev + 1);
    }
  };

  const handleDecreaseQuantity = () => {
    if (quantity > 1) {
        setQuantity(prev => prev - 1);
    }
  };
  
  const handleAddToCart = () => {
      if (selectedProduct && selectedProduct.stock >= quantity) {
          console.log(`Added ${quantity} x ${selectedProduct.title} to cart!`);
          closeModal();
      } else {
          console.warn("Cannot add to cart: Invalid quantity or out of stock.");
      }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FF9F66" />
        <Text style={styles.loadingText}>Loading products...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerGreeting}>Welcome Back</Text>
            <Text style={styles.headerTitle}>Discover Products</Text>
          </View>
          <View style={styles.headerIcon}>
            <Text style={styles.headerIconText}>PM</Text>
          </View>
        </View>
        <Text style={styles.headerSubtitle}>
          {filteredProducts.length} items available
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchBar}
          placeholder="Search for products..."
          placeholderTextColor="#C0C0C0"
          value={search}
          onChangeText={handleSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')} style={styles.clearButton}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => (item.id || item._id).toString()}
        renderItem={({ item }) => (
          <ProductCard product={item} onPress={() => handleProductPress(item)} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Enhanced Modal */}
      <Modal
        visible={!!selectedProduct}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedProduct && (
              <>
                {/* Top Close Button */}
                <View style={styles.modalHeaderBar}>
                  <TouchableOpacity onPress={closeModal} style={styles.modalCloseTopButton}>
                    <Text style={styles.modalCloseTopIcon}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView 
                    showsVerticalScrollIndicator={false} 
                    contentContainerStyle={{ paddingBottom: Platform.OS === 'ios' ? 120 : 100 }} 
                >

                  {/* Product Images Carousel */}
                  {selectedProduct.images && selectedProduct.images.length > 0 ? (
                    <View style={styles.imageCarouselContainer}>
                      <ScrollView
                        ref={imageScrollRef}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onScroll={onImageScroll}
                        scrollEventThrottle={16}
                      >
                        {selectedProduct.images.map((image, index) => (
                          <Image
                            key={index}
                            source={{ uri: image }}
                            style={styles.productImage}
                            resizeMode="cover"
                          />
                        ))}
                      </ScrollView>

                      {selectedProduct.images.length > 1 && (
                        <View style={styles.dotsContainer}>
                          {selectedProduct.images.map((_, index) => (
                            <View
                              key={index}
                              style={[
                                styles.dot,
                                activeImageIndex === index && styles.activeDot,
                              ]}
                            />
                          ))}
                        </View>
                      )}
                    </View>
                  ) : selectedProduct.thumbnail ? (
                    <Image
                      source={{ uri: selectedProduct.thumbnail }}
                      style={styles.productImage}
                      resizeMode="cover"
                    />
                  ) : null}

                  {/* Title & Price Section */}
                  <View style={styles.productInfoSection}>
                    <Text style={styles.modalTitle}>{selectedProduct.title}</Text>
                    
                    <View style={styles.priceRow}>
                      <View style={styles.pricePill}>
                        <Text style={styles.modalPrice}>₹{selectedProduct.price}</Text>
                      </View>
                      {selectedProduct.discountPercentage > 0 && (
                        <View style={styles.discountBadge}>
                          <Text style={styles.discountText}>{selectedProduct.discountPercentage}% OFF</Text>
                        </View>
                      )}
                    </View>

                    {/* Sub Info Row */}
                    <View style={styles.subInfoRow}>
                      <View style={styles.categoryBadge}>
                        <Text style={styles.categoryText}>{selectedProduct.category}</Text>
                      </View>
                      <View style={styles.ratingContainer}>
                        <Text style={styles.ratingText}>⭐ {selectedProduct.rating}</Text>
                        <Text style={styles.stockText}>
                          ({selectedProduct.stock > 0 ? `${selectedProduct.stock} in stock` : 'Out of stock'})
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Description */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About this product</Text>
                    <Text style={styles.descriptionText}>{selectedProduct.description}</Text>
                  </View>

                  {/* Product Details Grid */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Product Details</Text>
                    <View style={styles.detailsGrid}>
                      <DetailItem label="Brand" value={selectedProduct.brand} />
                      <DetailItem label="SKU" value={selectedProduct.sku} />
                      <DetailItem label="Weight" value={`${selectedProduct.weight}g`} />
                      <DetailItem label="Min Order" value={selectedProduct.minimumOrderQuantity} />
                      {selectedProduct.dimensions && (
                        <DetailItem 
                          label="Dimensions" 
                          value={`${selectedProduct.dimensions.width}×${selectedProduct.dimensions.height}×${selectedProduct.dimensions.depth} cm`} 
                        />
                      )}
                    </View>
                  </View>

                  {/* Shipping & Warranty */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Shipping & Returns</Text>
                    <InfoCard 
                      icon="📦" 
                      title="Shipping" 
                      text={selectedProduct.shippingInformation} 
                    />
                    <InfoCard 
                      icon="🛡️" 
                      title="Warranty" 
                      text={selectedProduct.warrantyInformation} 
                    />
                    <InfoCard 
                      icon="↩️" 
                      title="Return Policy" 
                      text={selectedProduct.returnPolicy} 
                    />
                  </View>

                  {/* Tags */}
                  {selectedProduct.tags && selectedProduct.tags.length > 0 && (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Tags</Text>
                      <View style={styles.tagsContainer}>
                        {selectedProduct.tags.map((tag, idx) => (
                          <View key={idx} style={styles.tag}>
                            <Text style={styles.tagText}>{tag}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* Reviews */}
                  {selectedProduct.reviews && selectedProduct.reviews.length > 0 && (
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>Customer Reviews</Text>
                      {selectedProduct.reviews.slice(0, 3).map((review, index) => (
                        <View key={index} style={styles.reviewCard}>
                          <View style={styles.reviewHeader}>
                            <Text style={styles.reviewerName}>{review.reviewerName}</Text>
                            <Text style={styles.reviewRating}>⭐ {review.rating}</Text>
                          </View>
                          <Text style={styles.reviewComment}>"{review.comment}"</Text>
                          {review.date && (
                            <Text style={styles.reviewDate}>
                              {new Date(review.date).toLocaleDateString()}
                            </Text>
                          )}
                        </View>
                      ))}
                      {selectedProduct.reviews.length > 3 && (
                          <Text style={styles.viewAllReviewsText}>
                              + {selectedProduct.reviews.length - 3} more reviews
                          </Text>
                      )}
                    </View>
                  )}
                </ScrollView>
                
                {/* Fixed Action Bar */}
                <View style={styles.bottomActionBar}>
                    <View style={styles.quantitySelector}>
                        <TouchableOpacity 
                            onPress={handleDecreaseQuantity} 
                            style={styles.quantityButton}
                            disabled={quantity === 1}
                        >
                            <Text style={[styles.quantityButtonText, quantity === 1 && styles.disabledText]}>−</Text>
                        </TouchableOpacity>
                        <Text style={styles.quantityText}>{quantity}</Text>
                        <TouchableOpacity 
                            onPress={handleIncreaseQuantity} 
                            style={styles.quantityButton}
                            disabled={selectedProduct.stock <= quantity}
                        >
                            <Text style={[styles.quantityButtonText, selectedProduct.stock <= quantity && styles.disabledText]}>+</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity 
                        style={[
                            styles.actionButton,
                            selectedProduct.stock === 0 && styles.disabledButton
                        ]}
                        onPress={handleAddToCart}
                        disabled={selectedProduct.stock === 0 || selectedProduct.stock < quantity}
                    >
                        <Text style={styles.actionButtonText}>
                            {selectedProduct.stock === 0 ? 'Out of Stock' : `Add ${quantity} to Cart`}
                        </Text>
                    </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5EF',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF5EF',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#757575',
    fontWeight: '600',
  },

  // Header
  header: {
    backgroundColor: '#FFF',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 45,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#FF9F66',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerGreeting: {
    fontSize: 14,
    color: '#757575',
    fontWeight: '500',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D2D2D',
  },
  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#FF9F66',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF9F66',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  headerIconText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#757575',
    fontWeight: '500',
  },

  // Search Bar
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    height: 54,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  searchBar: {
    flex: 1,
    fontSize: 16,
    color: '#2D2D2D',
  },
  clearButton: {
    padding: 4,
  },
  clearIcon: {
    fontSize: 18,
    color: '#757575',
    fontWeight: '600',
  },
  
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 8,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(45, 45, 45, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF5EF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '95%',
    paddingHorizontal: 0,
  },
  modalHeaderBar: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    alignItems: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: '#FFE8D6',
  },
  modalCloseTopButton: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  modalCloseTopIcon: {
    fontSize: 18,
    color: '#2D2D2D',
    fontWeight: 'bold',
  },

  // Carousel
  imageCarouselContainer: {
    marginBottom: 20,
    position: 'relative',
    backgroundColor: '#FFF',
  },
  productImage: {
    width: width,
    height: width * 0.85,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'absolute',
    bottom: 15,
    left: 0,
    right: 0,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#FF9F66',
    width: 24,
    height: 8,
    borderRadius: 4,
  },

  // Product Info
  productInfoSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#FFE8D6',
  },
  modalTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#2D2D2D',
    lineHeight: 32,
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  pricePill: {
    backgroundColor: '#FF9F66',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 10,
    shadowColor: '#FF9F66',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  modalPrice: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFF',
  },
  discountBadge: {
    backgroundColor: '#FFE8D6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  discountText: {
    fontSize: 14,
    color: '#FF9F66',
    fontWeight: '700',
  },

  // Sub Info
  subInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: '#FFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  categoryText: {
    color: '#FF9F66',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D2D2D',
    marginRight: 6,
  },
  stockText: {
    fontSize: 13,
    color: '#757575',
    fontWeight: '500',
  },

  // Sections
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: 14,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#555',
  },
  
  // Details Grid
  detailsGrid: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    overflow: 'hidden',
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  detailLabel: {
    fontSize: 15,
    color: '#757575',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 15,
    color: '#2D2D2D',
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },

  // Info Cards
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  infoIcon: {
    fontSize: 24,
    marginRight: 14,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D2D2D',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 20,
  },

  // Tags
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    backgroundColor: '#FFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  tagText: {
    fontSize: 13,
    color: '#FF9F66',
    fontWeight: '600',
  },

  // Reviews
  reviewCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  reviewerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D2D2D',
  },
  reviewRating: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FF9F66',
  },
  reviewComment: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  reviewDate: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
  },
  viewAllReviewsText: {
      color: '#FF9F66',
      fontWeight: '700',
      marginTop: 5,
      textAlign: 'center',
      fontSize: 15,
  },

  // Bottom Action Bar
  bottomActionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5EF',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    overflow: 'hidden',
    height: 50,
  },
  quantityButton: {
    width: 45,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  quantityButtonText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D2D2D',
  },
  disabledText: {
    color: '#C0C0C0',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D2D2D',
    paddingHorizontal: 12,
    minWidth: 40,
    textAlign: 'center',
  },

  actionButton: {
    flex: 1,
    backgroundColor: '#FF9F66', 
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginLeft: 12,
    height: 50,
    justifyContent: 'center',
    shadowColor: '#FF9F66',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  },
  actionButtonText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 17,
  },
  disabledButton: {
    backgroundColor: '#C0C0C0',
    shadowOpacity: 0.2,
  }
});
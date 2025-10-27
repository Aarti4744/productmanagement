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
  Platform, // For potential safe area handling
} from 'react-native';
// NOTE: Ensure these imports are correct in your project structure
import { getProducts } from '../api/productApi'; 
import ProductCard from '../components/ProductCard'; 

const { width } = Dimensions.get('window');

// --- Helper Components (Defined outside of HomeScreen for performance and correctness) ---

const DetailItem = ({ label, value }) => (
  <View style={redesignedStyles.detailItem}>
    <Text style={redesignedStyles.detailLabel}>{label}</Text>
    <Text style={redesignedStyles.detailValue}>{value}</Text>
  </View>
);

const InfoCard = ({ icon, title, text }) => (
  <View style={redesignedStyles.infoCard}>
    <Text style={redesignedStyles.infoIcon}>{icon}</Text>
    <View style={redesignedStyles.infoContent}>
      <Text style={redesignedStyles.infoTitle}>{title}</Text>
      <Text style={redesignedStyles.infoText}>{text}</Text>
    </View>
  </View>
);

// ---------------------------------------------------------------------------------------


const HomeScreen = () => {
  // ✅ ALL HOOKS CALLED UNCONDITIONALLY AT THE TOP LEVEL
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
    setQuantity(1); // Reset quantity when modal opens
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
          // You would typically dispatch an action here
          closeModal();
      } else {
          console.warn("Cannot add to cart: Invalid quantity or out of stock.");
      }
  };


  // --- CONDITIONAL EARLY RETURN FOR LOADING STATE ---
  if (loading) {
    return (
      <View style={redesignedStyles.loaderContainer}>
        <ActivityIndicator size="large" color="#00a896" />
        <Text style={redesignedStyles.loadingText}>Loading products...</Text>
      </View>
    );
  }

  // --- MAIN COMPONENT RENDER ---
  return (
    <View style={redesignedStyles.container}>
      
      {/* Header */}
      <View style={redesignedStyles.header}>
        <Text style={redesignedStyles.headerTitle}>Discover</Text>
        <Text style={redesignedStyles.headerSubtitle}>
          {filteredProducts.length} unique items
        </Text>
      </View>

      {/* Search Bar */}
      <View style={redesignedStyles.searchContainer}>
        <Text style={redesignedStyles.searchIcon}>🔍</Text>
        <TextInput
          style={redesignedStyles.searchBar}
          placeholder="Search products..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={handleSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')} style={redesignedStyles.clearButton}>
            <Text style={redesignedStyles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => (item.id || item._id).toString()}
        renderItem={({ item }) => (
          <ProductCard product={item} onPress={() => handleProductPress(item)} />
        )}
        contentContainerStyle={redesignedStyles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Enhanced Modal */}
      <Modal
        visible={!!selectedProduct}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}
      >
        <View style={redesignedStyles.modalOverlay}>
          <View style={redesignedStyles.modalContent}>
            {selectedProduct && (
              <>
                {/* Top Close Button */}
                <View style={redesignedStyles.modalHeaderBar}>
                  <TouchableOpacity onPress={closeModal} style={redesignedStyles.modalCloseTopButton}>
                    <Text style={redesignedStyles.modalCloseTopIcon}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* SCROLLVIEW CONTENT */}
                <ScrollView 
                    showsVerticalScrollIndicator={false} 
                    // Padding adjusted for the fixed bottom action bar
                    contentContainerStyle={{ paddingBottom: Platform.OS === 'ios' ? 120 : 100 }} 
                >

                  {/* Product Images Carousel */}
                  {selectedProduct.images && selectedProduct.images.length > 0 ? (
                    <View style={redesignedStyles.imageCarouselContainer}>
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
                            style={redesignedStyles.productImage}
                            resizeMode="cover"
                          />
                        ))}
                      </ScrollView>

                      {/* Image Indicator Dots */}
                      {selectedProduct.images.length > 1 && (
                        <View style={redesignedStyles.dotsContainer}>
                          {selectedProduct.images.map((_, index) => (
                            <View
                              key={index}
                              style={[
                                redesignedStyles.dot,
                                activeImageIndex === index && redesignedStyles.activeDot,
                              ]}
                            />
                          ))}
                        </View>
                      )}
                    </View>
                  ) : selectedProduct.thumbnail ? (
                    <Image
                      source={{ uri: selectedProduct.thumbnail }}
                      style={redesignedStyles.productImage}
                      resizeMode="cover"
                    />
                  ) : null}

                  {/* Title & Price Section */}
                  <View style={redesignedStyles.productInfoSection}>
                    <View style={redesignedStyles.titlePriceRow}>
                      <Text style={redesignedStyles.modalTitle}>{selectedProduct.title}</Text>
                      <View style={redesignedStyles.pricePill}>
                        <Text style={redesignedStyles.modalPrice}>₹{selectedProduct.price}</Text>
                      </View>
                    </View>

                    {/* Sub Info Row */}
                    <View style={redesignedStyles.subInfoRow}>
                      <View style={redesignedStyles.categoryBadge}>
                        <Text style={redesignedStyles.categoryText}>{selectedProduct.category}</Text>
                      </View>
                      <View style={redesignedStyles.ratingContainer}>
                        <Text style={redesignedStyles.ratingText}>
                          ⭐ {selectedProduct.rating}
                        </Text>
                        <Text style={redesignedStyles.stockText}>
                          ({selectedProduct.stock > 0 ? `${selectedProduct.stock} in stock` : 'Out of stock'})
                        </Text>
                      </View>
                    </View>
                    
                    {selectedProduct.discountPercentage > 0 && (
                      <Text style={redesignedStyles.discountText}>
                        Save {selectedProduct.discountPercentage}%!
                      </Text>
                    )}
                  </View>

                  {/* Description */}
                  <View style={redesignedStyles.section}>
                    <Text style={redesignedStyles.sectionTitle}>Description</Text>
                    <Text style={redesignedStyles.descriptionText}>{selectedProduct.description}</Text>
                  </View>

                  {/* Product Details Grid */}
                  <View style={redesignedStyles.section}>
                    <Text style={redesignedStyles.sectionTitle}>Key Details</Text>
                    <View style={redesignedStyles.detailsGrid}>
                      <DetailItem label="Brand" value={selectedProduct.brand} />
                      <DetailItem label="SKU" value={selectedProduct.sku} />
                      <DetailItem label="Weight" value={`${selectedProduct.weight}g`} />
                      <DetailItem label="Min Order" value={selectedProduct.minimumOrderQuantity} />
                      {selectedProduct.dimensions && (
                        <DetailItem 
                          label="Dimensions" 
                          value={`${selectedProduct.dimensions.width}x${selectedProduct.dimensions.height}x${selectedProduct.dimensions.depth} cm`} 
                        />
                      )}
                    </View>
                  </View>

                  {/* Shipping & Warranty */}
                  <View style={redesignedStyles.section}>
                    <Text style={redesignedStyles.sectionTitle}>Logistics</Text>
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
                    <View style={redesignedStyles.section}>
                      <Text style={redesignedStyles.sectionTitle}>Tags</Text>
                      <View style={redesignedStyles.tagsContainer}>
                        {selectedProduct.tags.map((tag, idx) => (
                          <View key={idx} style={redesignedStyles.tag}>
                            <Text style={redesignedStyles.tagText}>{tag}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* Reviews */}
                  {selectedProduct.reviews && selectedProduct.reviews.length > 0 && (
                    <View style={redesignedStyles.section}>
                      <Text style={redesignedStyles.sectionTitle}>Customer Reviews</Text>
                      {selectedProduct.reviews.slice(0, 3).map((review, index) => (
                        <View key={index} style={redesignedStyles.reviewCard}>
                          <View style={redesignedStyles.reviewHeader}>
                            <Text style={redesignedStyles.reviewerName}>{review.reviewerName}</Text>
                            <Text style={redesignedStyles.reviewRating}>⭐ {review.rating}</Text>
                          </View>
                          <Text style={redesignedStyles.reviewComment}>"{review.comment}"</Text>
                          {review.date && (
                            <Text style={redesignedStyles.reviewDate}>
                              {new Date(review.date).toLocaleDateString()}
                            </Text>
                          )}
                        </View>
                      ))}
                      {selectedProduct.reviews.length > 3 && (
                          <Text style={redesignedStyles.viewAllReviewsText}>
                              + {selectedProduct.reviews.length - 3} more reviews
                          </Text>
                      )}
                    </View>
                  )}
                </ScrollView>
                
                {/* Fixed Action Bar at Bottom with Quantity Selector */}
                <View style={redesignedStyles.bottomActionBar}>
                    {/* Quantity Selector */}
                    <View style={redesignedStyles.quantitySelector}>
                        <TouchableOpacity 
                            onPress={handleDecreaseQuantity} 
                            style={redesignedStyles.quantityButton}
                            disabled={quantity === 1}
                        >
                            <Text style={redesignedStyles.quantityButtonText}>-</Text>
                        </TouchableOpacity>
                        <Text style={redesignedStyles.quantityText}>{quantity}</Text>
                        <TouchableOpacity 
                            onPress={handleIncreaseQuantity} 
                            style={redesignedStyles.quantityButton}
                            disabled={selectedProduct.stock <= quantity}
                        >
                            <Text style={redesignedStyles.quantityButtonText}>+</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Primary Add to Cart Button */}
                    <TouchableOpacity 
                        style={[
                            redesignedStyles.actionButton,
                            selectedProduct.stock === 0 && redesignedStyles.disabledButton
                        ]}
                        onPress={handleAddToCart}
                        disabled={selectedProduct.stock === 0 || selectedProduct.stock < quantity}
                    >
                        <Text style={redesignedStyles.actionButtonText}>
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

// --- REDESIGNED STYLES ---

const redesignedStyles = StyleSheet.create({
  // Global & Base
  container: {
    flex: 1,
    backgroundColor: '#f4f4f7',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f4f4f7',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },

  // Header
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    paddingBottom: 20,
    borderBottomWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: '#1e1e1e',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
  },

  // Search Bar
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
    color: '#888',
  },
  searchBar: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 4,
  },
  clearIcon: {
    fontSize: 18,
    color: '#999',
  },
  
  // Product List
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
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
    borderBottomColor: '#f0f0f0',
    marginBottom: 10,
  },
  modalCloseTopButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseTopIcon: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },

  // Carousel
  imageCarouselContainer: {
    marginBottom: 20,
    position: 'relative',
  },
  productImage: {
    width: width,
    height: width * 0.8,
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
    width: 10,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.7)',
    marginHorizontal: 3,
  },
  activeDot: {
    backgroundColor: '#00a896',
    width: 20,
    height: 4,
  },

  // Product Info
  productInfoSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  titlePriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  modalTitle: {
    flex: 1,
    fontSize: 28,
    fontWeight: '800',
    color: '#1e1e1e',
    lineHeight: 34,
    marginRight: 10,
  },
  pricePill: {
    backgroundColor: '#00a896',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
  },
  modalPrice: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },

  // Sub Info
  subInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryBadge: {
    backgroundColor: '#e8f4f8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  categoryText: {
    color: '#00a896',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e1e1e',
    marginRight: 6,
  },
  stockText: {
    fontSize: 13,
    color: '#888',
  },
  discountText: {
    fontSize: 16,
    color: '#ff9500',
    fontWeight: '700',
    marginTop: 4,
  },

  // General Sections
  section: {
    marginBottom: 25,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e1e1e',
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#00a896',
    paddingLeft: 10,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#555',
  },
  
  // Details Grid
  detailsGrid: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#1e1e1e',
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },

  // Info Cards (Logistics)
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#fcfcfc',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#00a89620',
  },
  infoIcon: {
    fontSize: 24,
    marginRight: 15,
    alignSelf: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e1e1e',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },

  // Tags
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    backgroundColor: '#e8f4f8',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 13,
    color: '#00a896',
    fontWeight: '600',
  },

  // Reviews
  reviewCard: {
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#e0e0e0',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  reviewerName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e1e1e',
  },
  reviewRating: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffc107',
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
      color: '#00a896',
      fontWeight: '600',
      marginTop: 5,
      textAlign: 'center',
  },

  // BOTTOM ACTION BAR STYLES
  bottomActionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingBottom: Platform.OS === 'ios' ? 30 : 15, // Extra padding for iPhone safe area
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  // Quantity Selector Group
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    overflow: 'hidden',
    height: 50, 
  },
  quantityButton: {
    width: 45,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e1e1e',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e1e1e',
    paddingHorizontal: 8,
    minWidth: 30,
    textAlign: 'center',
  },

  // Primary Action Button
  actionButton: {
    flex: 1,
    backgroundColor: '#00a896', 
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginLeft: 15,
    height: 50,
    justifyContent: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 17,
  },
  disabledButton: {
    backgroundColor: '#a0a0a0', // Gray out when disabled
  }
});
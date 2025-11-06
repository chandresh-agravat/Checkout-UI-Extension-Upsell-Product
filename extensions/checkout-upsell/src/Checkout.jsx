import React, {useState, useEffect} from 'react';
import {
  reactExtension,
  BlockStack,
  Button,
  Text,
  Image,
  InlineLayout,
  useApplyCartLinesChange,
} from '@shopify/ui-extensions-react/checkout';

export default reactExtension('purchase.checkout.block.render', () => <App />);

function App() {
  const applyCartLinesChange = useApplyCartLinesChange();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(null);

  // TODO: Replace with your store and token
  const storeDomain = process.env.STORE_DOMAIN || 'YOUR_STORE.myshopify.com';
  const storefrontToken = process.env.STOREFRONT_TOKEN || 'YOUR_STOREFRONT_ACCESS_TOKEN';
  const collectionHandle = process.env.COLLECTION_HANDLE || 'upsell-products';

  useEffect(() => {
    async function fetchCollection() {
      try {
        const query = `{
          collection(handle: \"${collectionHandle}\") {
            products(first: 10) {
              edges {
                node {
                  id
                  title
                  featuredImage { url altText }
                  variants(first: 1) {
                    edges {
                      node {
                        id
                        price { amount currencyCode }
                      }
                    }
                  }
                }
              }
            }
          }
        }`;

        const response = await fetch(`https://${storeDomain}/api/2024-10/graphql.json`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Storefront-Access-Token': storefrontToken
          },
          body: JSON.stringify({query})
        });

        const result = await response.json();
        const edges = result?.data?.collection?.products?.edges || [];
        const items = edges.map(({node}) => {
          const variantEdge = node.variants.edges[0];
          return {
            title: node.title,
            image: node.featuredImage?.url || null,
            alt: node.featuredImage?.altText || node.title,
            variantId: variantEdge ? variantEdge.node.id : null,
            price: variantEdge ? `${variantEdge.node.price.amount} ${variantEdge.node.price.currencyCode}` : ''
          };
        });
        setProducts(items);
      } catch (e) {
        console.error('Error fetching collection:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchCollection();
  }, []);

  async function addToCart(variantId) {
    if (!applyCartLinesChange || !variantId) return;
    setAdding(variantId);
    try {
      const result = await applyCartLinesChange({
        type: 'addCartLine',
        merchandiseId: variantId,
        quantity: 1
      });
      if (result.type === 'error') {
        console.error('Add to cart error', result);
      }
    } catch (e) {
      console.error('applyCartLinesChange failed', e);
    } finally {
      setAdding(null);
    }
  }

  if (loading) return <Text>Loading recommendations...</Text>;
  if (!products.length) return (
    <BlockStack spacing="tight">
      <Text>No recommendations</Text>
    </BlockStack>
  );

  return (
    <BlockStack spacing="loose">
      <Text weight="bold">You might also like</Text>

      <div style={{ display: 'flex', overflowX: 'auto', gap: 12, paddingBottom: 6 }}>
        {products.map(p => (
          <div key={p.variantId || p.title} style={{
            minWidth: 150,
            border: '1px solid #eee',
            borderRadius: 8,
            padding: 8,
            background: '#fff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch'
          }}>
            <div style={{height: 96, display:'flex', alignItems:'center', justifyContent:'center'}}>
              {p.image ? <Image source={p.image} alt={p.alt} /> : null}
            </div>
            <div style={{paddingTop:8, flexGrow:1}}>
              <Text size="small">{p.title}</Text>
              <Text appearance="subdued" size="small">{p.price}</Text>
            </div>
            <InlineLayout gap="tight" blockAlign="end" style={{marginTop:8}}>
              <Button onPress={() => addToCart(p.variantId)} loading={adding === p.variantId}>
                Add
              </Button>
            </InlineLayout>
          </div>
        ))}
      </div>
    </BlockStack>
  );
}

import React from 'react';
import {
  Box,
  Button,
  Input,
  Stack,
  Text,
  Link as ChakraLink ,
  Heading
  
} from '@chakra-ui/react';
import { useColorMode, useToken } from '@chakra-ui/system';
import { Field } from '@chakra-ui/react';
import { Alert, AlertIcon } from '@chakra-ui/alert';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
interface LoginFormData {
  email: string;
  password: string;
}

export const LoginPage: React.FC = () => {
  const { login, isAuthenticated, isLoading, error, clearError } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const { colorMode } = useColorMode();
  // const [bgLight, bgDark] = useToken('colors', ['gray.50', 'gray.800']);
  const [cardLight, cardDark] = useToken('colors', ['white', 'gray.700']);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data: LoginFormData) => {
    clearError();
    await login(data.email, data.password);
  };

  return (
    <Box
      minH="100vh"
      // bg={colorMode === 'light' ? bgLight : bgDark}
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <Stack gap={8} mx="auto" maxW="lg" py={12} px={6}>
        <Stack align="center">
          <Heading fontSize="4xl">Sign in to your account</Heading>
          <Text fontSize="lg" color="gray.600">
            to enjoy all of our cool features ✌️
          </Text>
        </Stack>
        <Box
          borderRadius="lg"
          bg={colorMode === 'light' ? cardLight : cardDark}
          boxShadow="lg"
          p={8}
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack gap={4}>
              {error && (
                <Alert status="error">
                  <AlertIcon />
                  {error}
                </Alert>
              )}

              <Field.Root isInvalid={!!errors.email}>
                <Field.Label>Email address</Field.Label>
                <Input
                  type="email"
                  {...register('email', { required: 'Email is required' })}
                />
                <Field.ErrorText>{errors.email?.message}</Field.ErrorText>
              </Field.Root>

              <Field.Root isInvalid={!!errors.password}>
                <Field.Label>Password</Field.Label>
                <Input
                  type="password"
                  {...register('password', { required: 'Password is required' })}
                />
                <Field.ErrorText>{errors.password?.message}</Field.ErrorText>
              </Field.Root>

              <Stack gap={6}>
                <Button
                  type="submit"
                  bg="blue.400"
                  color="white"
                  _hover={{ bg: 'blue.500' }}
                  loading={isLoading}
                  loadingText="Signing in..."
                >
                  Sign in
                </Button>
              </Stack>

              <Stack pt={6}>
                <Text textAlign="center">
                  Don&apos;t have an account?{' '}
                  <ChakraLink href="/register" color="blue.400">
  Sign up
</ChakraLink>
                </Text>
              </Stack>
            </Stack>
          </form>
        </Box>
      </Stack>
    </Box>
  );
};

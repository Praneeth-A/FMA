import React from 'react';
import { Box, Button } from '@chakra-ui/react';
import { Alert, AlertIcon } from '@chakra-ui/alert';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: any) {
    // Optional: log to an error reporting service
    console.error('ErrorBoundary caught error:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box m={8}>
          <Alert status="error">
            <AlertIcon />
            {this.state.error?.message || 'Something went wrong.'}
          </Alert>
          <Button mt={4} colorScheme="blue" onClick={this.handleReload}>
            Reload Page
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}

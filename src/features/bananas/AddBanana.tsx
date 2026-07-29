import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useGetBananasQuery, usePostBananaMutation } from './bananasApiSlice';

interface AddBananaProps {
    setShowSuccess: React.Dispatch<React.SetStateAction<boolean>>;
}

const AddBanana = ({ setShowSuccess }: AddBananaProps) => {
    const navigate = useNavigate();

    const [newBanana, setNewBanana] = useState({
        descriptor: '',
        rating: '',
    });

    const [postBanana, { isLoading: isPostLoading, isError }] =
        usePostBananaMutation();
    const { refetch, isFetching: isGetFetching } = useGetBananasQuery();

    const isLoading = isPostLoading || isGetFetching;
    const submitDisabled =
        isLoading || !newBanana.descriptor || newBanana.rating === '';
    const cancelDisabled = isLoading;

    const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNewBanana({ ...newBanana, [e.target.name]: e.target.value });
    };

    const handleCancel = () => {
        void navigate('/');
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log('Adding new Banana:', newBanana);

        try {
            const postResult = await postBanana({
                descriptor: newBanana.descriptor,
                rating: Number(newBanana.rating),
            }).unwrap();

            if (postResult.errorMessage) {
                throw new Error(postResult.errorMessage);
            }

            await refetch();
            setShowSuccess(true);
            navigate('/');
        } catch (error) {
            console.error('Error adding banana:', error);
        }
    };

    return (
        <div>
            <h1>Add Banana</h1>
            <p>Bananas are a great source of potassium!</p>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor='descriptor'>Descriptor:</label>
                    <input
                        type='text'
                        id='descriptor'
                        name='descriptor'
                        required
                        placeholder='Enter banana descriptor'
                        autoFocus
                        onChange={handleOnChange}
                        value={newBanana.descriptor}
                        disabled={isLoading}
                    />
                </div>
                <div>
                    <label htmlFor='rating'>Rating:</label>
                    <input
                        type='number'
                        id='rating'
                        name='rating'
                        required
                        placeholder='Enter rating'
                        onChange={handleOnChange}
                        value={newBanana.rating}
                        disabled={isLoading}
                    />
                </div>
                <button type='submit' disabled={submitDisabled}>
                    Add Banana
                </button>

                <button
                    type='button'
                    disabled={cancelDisabled}
                    onClick={handleCancel}
                >
                    Cancel
                </button>
                {isError && <p>Error adding banana. Please try again.</p>}
            </form>
        </div>
    );
};
export default AddBanana;
